import { IsEmail, MaxLength } from 'class-validator'
import { NormalizeEmail } from './email.transform'

export class ForgotPasswordDto {
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string
}
