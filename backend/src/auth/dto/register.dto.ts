import { IsEmail, IsString, Matches, MinLength, MaxLength, IsOptional } from 'class-validator'
import { NormalizeEmail, SanitizeText } from './email.transform'

export class RegisterDto {
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/(?=.*\p{L})(?=.*[\d\p{P}\p{S}])/u, {
    message: 'password must contain a letter and a digit or symbol',
  })
  password: string

  @IsOptional()
  @SanitizeText()
  @IsString()
  @MaxLength(100)
  name?: string
}
