import { IsEnum, IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { StudyLevel, StudyMode } from '@prisma/client'

export const PROGRAM_SORTS = [
  'medianSalary',
  'medianSalaryFirstYear',
  'relativeWageIndex',
  'unemploymentRisk',
  'avgJobSearchTimeMonths',
  'graduatesCount',
  'completionRate',
  'dropoutRate',
  'fieldName',
  'universityName',
] as const

export type ProgramSort = (typeof PROGRAM_SORTS)[number]

export class QueryProgramsDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string

  @IsOptional()
  @IsEnum(StudyLevel)
  level?: StudyLevel

  @IsOptional()
  @IsEnum(StudyMode)
  mode?: StudyMode

  @IsOptional()
  @IsString()
  @MaxLength(40)
  voivodeship?: string

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string

  /** Only programmes whose recorded matura requirements include this subject. */
  @IsOptional()
  @IsString()
  @MaxLength(60)
  subject?: string

  /** Only programmes whose latest recorded threshold is at most this many points (sample data). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  maxThreshold?: number

  /** Hide programmes with fewer graduates in their latest year (small groups are noisy). */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  minGraduates?: number = 0

  @IsOptional()
  @IsIn(PROGRAM_SORTS)
  sort?: ProgramSort = 'medianSalary'

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'desc'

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
  limit?: number = 25
}
