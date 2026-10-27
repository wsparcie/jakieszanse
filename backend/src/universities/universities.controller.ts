import { Controller, Get, Param, Query } from '@nestjs/common'
import { UniversitiesService } from './universities.service'
import { QueryUniversityDto } from './dto/query-university.dto'

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly universitiesService: UniversitiesService) {}

  @Get()
  findAll(@Query() query: QueryUniversityDto) {
    return this.universitiesService.findAll(query)
  }

  @Get('cities')
  getCities() {
    return this.universitiesService.getCities()
  }

  @Get('voivodeships')
  getVoivodeships() {
    return this.universitiesService.getVoivodeships()
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.universitiesService.findBySlug(slug)
  }

  @Get(':slug/stats')
  getStats(@Param('slug') slug: string) {
    return this.universitiesService.getStats(slug)
  }
}
