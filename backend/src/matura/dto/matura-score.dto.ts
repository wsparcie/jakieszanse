import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsNumber, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'
import { MaturaLevel } from '@prisma/client'

export class MaturaScoreDto {
  @IsString()
  @MaxLength(60)
  subject: string

  @IsEnum(MaturaLevel)
  level: MaturaLevel

  @IsNumber()
  @Min(0)
  @Max(100)
  score: number
}

export class CalculateDto {
  @IsArray()
  @ArrayMaxSize(15)
  @ValidateNested({ each: true })
  @Type(() => MaturaScoreDto)
  scores: MaturaScoreDto[]
}

/** A score saved in the user's profile. */
export class SaveMaturaScoreDto extends MaturaScoreDto {
  @IsInt()
  @Min(2005)
  @Max(2100)
  year: number
}
