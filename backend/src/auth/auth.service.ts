import {
  Injectable,
  Logger,
  UnauthorizedException,
  ServiceUnavailableException,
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

const DUMMY_PASSWORD_HASH = '$2a$12$V3zwd3Uyu18tt8vHXhc/uurcLPAyFsDQteUDOFdG2n8/2CFWdLW72'

const REGISTER_RESPONSE = 'if this address is new, a verification link was sent'

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name)

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email)
    if (existing) {
      if (!existing.emailVerifiedAt) {
        const token = await this.issueVerificationToken(existing.id)
        await this.sendVerificationMail(existing.email, token).catch((error) =>
          this.logger.warn(`Could not resend verification to ${dto.email}: ${(error as Error).message}`),
        )
      }
      return { message: REGISTER_RESPONSE }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12)
    let user: Awaited<ReturnType<UsersService['create']>> | undefined
    try {
      user = await this.usersService.create({
        email: dto.email,
        passwordHash,
        name: dto.name,
      })
      const token = await this.issueVerificationToken(user.id)
      await this.sendVerificationMail(user.email, token)
    } catch (error) {
      if (user) {
        await this.usersService.deleteAccount(user.id).catch(() => undefined)
      }
      this.logger.error(`Registration failed for ${dto.email}: ${(error as Error).message}`)
      throw new ServiceUnavailableException('Could not send the verification e-mail. Please try again.')
    }

    return { message: REGISTER_RESPONSE }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email)
    const valid = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH)

    if (!user || !valid || !user.emailVerifiedAt) {
      throw new UnauthorizedException('Invalid credentials')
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
    if (user && !user.emailVerifiedAt) {
      const token = await this.issueVerificationToken(user.id)
      await this.sendVerificationMail(user.email, token).catch((error) =>
        this.logger.warn(`Could not resend verification to ${email}: ${(error as Error).message}`),
      )
    }
    return { message: 'if the address is registered, a new link was sent' }
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email)
    if (user) {
      const token = await this.issuePasswordResetToken(user.id)
      const link = `${this.frontendUrl}/reset-password?token=${token}`
      await this.safeSend({
        to: user.email,
        subject: 'Reset hasła — jakieszanse.pl',
        text: `Aby ustawić nowe hasło, otwórz ten link (ważny 1 godzinę): ${link}`,
        html: `<p>Aby ustawić nowe hasło, otwórz ten link (ważny 1 godzinę):</p><p><a href="${link}">${link}</a></p>`,
      })
    }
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

  private async safeSend(message: Parameters<MailService['send']>[0]) {
    try {
      await this.mailService.send(message)
    } catch (error) {
      this.logger.error(`Could not send "${message.subject}" to ${message.to}: ${(error as Error).message}`)
    }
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
