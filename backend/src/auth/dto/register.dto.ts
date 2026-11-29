import { IsEmail, IsString, Matches, MinLength, MaxLength, IsOptional } from 'class-validator'
import { NormalizeEmail, SanitizeText, StrictString } from './email.transform'

// Letters (any script), combining marks, digits, spaces and . ' ’ -
const NAME_PATTERN = /^[\p{L}\p{M}\p{N} .'’-]+$/u

export class RegisterDto {
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string

  @StrictString()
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
  @Matches(NAME_PATTERN, { message: 'name contains invalid characters' })
  name?: string
}
