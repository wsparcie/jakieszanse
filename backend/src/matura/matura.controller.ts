import { Controller, Get, Post, Body, Query } from '@nestjs/common'
import { MaturaService, MaturaScore } from './matura.service'

@Controller('matura')
export class MaturaController {
  constructor(private readonly maturaService: MaturaService) {}

  @Get('stats')
  getStats(@Query('year') year?: string, @Query('subject') subject?: string) {
    return this.maturaService.getStats(
      year ? parseInt(year) : undefined,
      subject,
    )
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
  calculateChances(@Body() body: { scores: MaturaScore[] }) {
    return this.maturaService.calculateChances(body.scores)
  }
}
