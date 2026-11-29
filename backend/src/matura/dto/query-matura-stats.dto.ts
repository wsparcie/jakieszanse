import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'
import { Type } from 'class-transformer'

/** Filters for /matura/stats. The year is bounded so it always fits an integer column. */
export class QueryMaturaStatsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number

  @IsOptional()
  @IsString()
  @MaxLength(100)
  subject?: string
}
