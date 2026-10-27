import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'

/** Filters shared by /news and /events. */
export class QueryUpdatesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  universityId?: number

  /** Entries of the universities that run this field of study */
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
