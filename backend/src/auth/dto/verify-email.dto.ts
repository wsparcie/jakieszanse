import { StrictString } from './email.transform'
import { IsString, Length } from 'class-validator'

export class VerifyEmailDto {
  @StrictString()
  @IsString()
  @Length(32, 128)
  token: string
}
