import { IsOptional, IsString, IsEnum, IsInt, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'
import { UniversityType } from '@prisma/client'

export class QueryUniversityDto {
  @IsOptional()
  @IsString()
  search?: string

  @IsOptional()
  @IsString()
  city?: string

  @IsOptional()
  @IsString()
  voivodeship?: string

  @IsOptional()
  @IsEnum(UniversityType)
  type?: UniversityType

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
