import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import * as bcrypt from 'bcryptjs'
import { randomBytes, createHash } from 'crypto'
import { UsersService } from '../users/users.service'
import { MailService } from '../mail/mail.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

const RESET_TTL_MS = 60 * 60 * 1000 // one hour

/** Tokens are high-entropy random values; a fast hash is enough to store them irreversibly. */
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email)
    if (existing) {
      throw new ConflictException('Email already in use')
    }

    const passwordHash = await bcrypt.hash(dto.password, 12)
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
    })

    const token = await this.issueVerificationToken(user.id)
    await this.sendVerificationMail(user.email, token)

    // No access token yet: the account is unusable until the e-mail is verified.
    return { user: this.sanitize(user), message: 'verify your e-mail' }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email)
    if (!user) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash)
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    if (!user.emailVerifiedAt) {
      throw new UnauthorizedException('Email not verified')
    }

    const token = this.signToken(user.id, user.email, user.role)
    return { access_token: token, user: this.sanitize(user) }
  }

  async verifyEmail(rawToken: string) {
    const user = await this.usersService.findByVerificationToken(hashToken(rawToken))
    if (!user) {
      throw new BadRequestException('Invalid or expired verification link')
    }

    const verified = await this.usersService.markEmailVerified(user.id)
    const token = this.signToken(verified.id, verified.email, verified.role)
    return { access_token: token, user: this.sanitize(verified) }
  }

  async resendVerification(email: string) {
    const user = await this.usersService.findByEmail(email)
    // Same response either way: don't reveal which addresses are registered.
    if (user && !user.emailVerifiedAt) {
      const token = await this.issueVerificationToken(user.id)
      await this.sendVerificationMail(user.email, token)
    }
    return { message: 'if the address is registered, a new link was sent' }
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email)
    if (user) {
      const token = await this.issuePasswordResetToken(user.id)
      const link = `${this.frontendUrl}/reset-password?token=${token}`
      await this.mailService.send({
        to: user.email,
        subject: 'Reset hasła — jakieszanse.pl',
        text: `Aby ustawić nowe hasło, otwórz ten link (ważny 1 godzinę): ${link}`,
        html: `<p>Aby ustawić nowe hasło, otwórz ten link (ważny 1 godzinę):</p><p><a href="${link}">${link}</a></p>`,
      })
    }
    // Always the same answer, whether or not the address exists.
    return { message: 'if the address is registered, a reset link was sent' }
  }

  async resetPassword(rawToken: string, password: string) {
    const user = await this.usersService.findByResetToken(hashToken(rawToken))
    if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
      throw new BadRequestException('Invalid or expired reset link')
    }

    const passwordHash = await bcrypt.hash(password, 12)
    await this.usersService.updatePassword(user.id, passwordHash)
    return { message: 'password changed' }
  }

  private get frontendUrl() {
    return this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173'
  }

  private async issueVerificationToken(userId: number) {
    const token = randomBytes(32).toString('hex')
    await this.usersService.setVerificationToken(userId, hashToken(token))
    return token
  }

  private async issuePasswordResetToken(userId: number) {
    const token = randomBytes(32).toString('hex')
    await this.usersService.setPasswordResetToken(
      userId,
      hashToken(token),
      new Date(Date.now() + RESET_TTL_MS),
    )
    return token
  }

  private async sendVerificationMail(email: string, token: string) {
    const link = `${this.frontendUrl}/verify-email?token=${token}`
    await this.mailService.send({
      to: email,
      subject: 'Potwierdź swój e-mail — jakieszanse.pl',
      text: `Aby aktywować konto, otwórz ten link: ${link}`,
      html: `<p>Dziękujemy za rejestrację! Aby aktywować konto, otwórz ten link:</p><p><a href="${link}">${link}</a></p>`,
    })
  }

  private signToken(userId: number, email: string, role: string) {
    return this.jwtService.sign({ sub: userId, email, role })
  }

  private sanitize(user: any) {
    const {
      passwordHash,
      emailVerificationToken,
      passwordResetToken,
      passwordResetExpires,
      ...rest
    } = user
    return rest
  }
}
