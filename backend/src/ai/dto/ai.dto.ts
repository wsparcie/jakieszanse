import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

// Every request costs model quota; these limits bound what one request can send.
const SLUG = /^[a-z0-9-]{1,100}$/

export class ChatMessageDto {
  @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant'

  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  content: string
}

export class ChatDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  messages: ChatMessageDto[]
}

/** The server looks up the field, the programme and the user's matura scores itself. */
export class GuideDto {
  @Matches(SLUG)
  fieldSlug: string

  @IsOptional()
  @Matches(SLUG)
  universitySlug?: string
}

export class CompareDto {
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(4)
  @Matches(SLUG, { each: true })
  fieldSlugs: string[]
}
