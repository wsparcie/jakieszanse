import { IsOptional, IsString, IsEnum, IsInt, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'
import { StudyLevel } from '@prisma/client'

export class QueryFieldDto {
  @IsOptional()
  @IsString()
  search?: string

  @IsOptional()
  @IsEnum(StudyLevel)
  level?: StudyLevel

  @IsOptional()
  @IsString()
  isced?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  page?: number = 1

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20
}
