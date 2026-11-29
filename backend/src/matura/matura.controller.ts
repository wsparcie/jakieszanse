import { Controller, Get, Post, Body, Query } from '@nestjs/common'
import { MaturaService } from './matura.service'
import { CalculateDto } from './dto/matura-score.dto'
import { QueryMaturaStatsDto } from './dto/query-matura-stats.dto'

@Controller('matura')
export class MaturaController {
  constructor(private readonly maturaService: MaturaService) {}

  @Get('stats')
  getStats(@Query() query: QueryMaturaStatsDto) {
    return this.maturaService.getStats(query.year, query.subject)
  }

  @Get('stats/subjects')
  getAvailableSubjects() {
    return this.maturaService.getAvailableSubjects()
  }

  @Get('stats/years')
  getAvailableYears() {
    return this.maturaService.getAvailableYears()
  }

  @Get('stats/subject')
  getStatsBySubject(@Query('name') subject: string) {
    return this.maturaService.getStatsBySubject(subject)
  }

  @Post('calculate')
  calculateChances(@Body() body: CalculateDto) {
    return this.maturaService.calculateChances(body.scores)
  }
}
