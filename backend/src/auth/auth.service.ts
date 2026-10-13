import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { UsersService } from '../users/users.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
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

    const token = this.signToken(user.id, user.email, user.role)
    return { access_token: token, user: this.sanitize(user) }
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

    const token = this.signToken(user.id, user.email, user.role)
    return { access_token: token, user: this.sanitize(user) }
  }

  private signToken(userId: number, email: string, role: string) {
    return this.jwtService.sign({ sub: userId, email, role })
  }

  private sanitize(user: any) {
    const { passwordHash, ...rest } = user
    return rest
  }
}
