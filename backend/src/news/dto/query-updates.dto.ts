import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'

export class QueryUpdatesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  universityId?: number

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]{1,100}$/)
  fieldSlug?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 10
}
