import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator'
import { NormalizeEmail, StrictString } from './email.transform'

export class LoginDto {
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string

  // Same bounds as registration, so absurd values are rejected before bcrypt runs.
  @StrictString()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string
}
