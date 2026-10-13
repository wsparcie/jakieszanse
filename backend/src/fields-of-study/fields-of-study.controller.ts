import { Controller, Get, Param, Query } from '@nestjs/common'
import { FieldsOfStudyService } from './fields-of-study.service'
import { QueryFieldDto } from './dto/query-field.dto'

@Controller('fields')
export class FieldsOfStudyController {
  constructor(private readonly fieldsService: FieldsOfStudyService) {}

  @Get()
  findAll(@Query() query: QueryFieldDto) {
    return this.fieldsService.findAll(query)
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.fieldsService.findBySlug(slug)
  }

  @Get(':slug/employment-trends')
  getEmploymentTrends(@Param('slug') slug: string) {
    return this.fieldsService.getEmploymentTrends(slug)
  }

  @Get('compare/multi')
  compare(@Query('slugs') slugs: string) {
    const slugList =
      slugs
        ?.split(',')
        .map((s) => s.trim())
        .filter(Boolean) ?? []
    return this.fieldsService.compare(slugList)
  }
}
