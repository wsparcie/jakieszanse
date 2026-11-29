import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator'
import { NormalizeEmail } from './email.transform'

export class LoginDto {
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string
}
