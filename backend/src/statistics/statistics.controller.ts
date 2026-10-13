import { Controller, Get, Query } from '@nestjs/common'
import { StatisticsService } from './statistics.service'

@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  getOverview() {
    return this.statisticsService.getOverview()
  }

  @Get('universities/research')
  getTopByResearch(@Query('limit') limit?: string) {
    return this.statisticsService.getTopUniversitiesByResearch(
      limit ? parseInt(limit) : 10,
    )
  }

  @Get('universities/employment')
  getTopByEmployment(@Query('limit') limit?: string) {
    return this.statisticsService.getTopUniversitiesByEmployment(
      limit ? parseInt(limit) : 10,
    )
  }

  @Get('rankings/salary')
  getSalaryRanking(@Query('limit') limit?: string) {
    return this.statisticsService.getSalaryRanking(limit ? parseInt(limit) : 20)
  }

  @Get('rankings/employment')
  getEmploymentRanking(@Query('limit') limit?: string) {
    return this.statisticsService.getEmploymentRanking(
      limit ? parseInt(limit) : 20,
    )
  }

  @Get('rankings/completion')
  getCompletionRanking(@Query('limit') limit?: string) {
    return this.statisticsService.getCompletionRanking(
      limit ? parseInt(limit) : 20,
    )
  }

  @Get('compare')
  comparePrograms(@Query('ids') ids: string) {
    const programIds =
      ids
        ?.split(',')
        .map((id) => parseInt(id.trim()))
        .filter(Boolean) ?? []
    return this.statisticsService.comparePrograms(programIds)
  }
}
