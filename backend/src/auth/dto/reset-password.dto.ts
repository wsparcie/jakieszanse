
import { IsString, Length, MaxLength, MinLength } from 'class-validator'
import { StrictString } from './email.transform'

export class ResetPasswordDto {
  @StrictString()
  @IsString()
  @Length(32, 128)
  token: string

  @StrictString()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string
}
