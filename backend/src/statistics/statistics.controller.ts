import { Controller, Get, Query, UseInterceptors } from '@nestjs/common'
import { StatisticsService } from './statistics.service'
import { QueryProgramsDto } from './dto/query-programs.dto'
import { StatisticsCacheInterceptor } from './statistics-cache.interceptor'

const limitOf = (value: string | undefined, fallback: number) =>
  Math.min(Math.max(parseInt(value ?? '') || fallback, 1), 100)

// ELA statistics change about once a year: let browsers/CDNs keep them for a few minutes.
@UseInterceptors(StatisticsCacheInterceptor)
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  getOverview() {
    return this.statisticsService.getOverview()
  }

  /** Which years and how much of the catalogue have data — so gaps are explicit. */
  @Get('coverage')
  getCoverage() {
    return this.statisticsService.getCoverage()
  }

  @Get('programs')
  getPrograms(@Query() query: QueryProgramsDto) {
    return this.statisticsService.getPrograms(query)
  }

  @Get('universities')
  getUniversityTable(@Query('limit') limit?: string) {
    return this.statisticsService.getUniversityTable(limitOf(limit, 50))
  }

  @Get('universities/research')
  getTopByResearch(@Query('limit') limit?: string) {
    return this.statisticsService.getTopUniversitiesByResearch(limitOf(limit, 10))
  }

  @Get('universities/employment')
  getTopByEmployment(@Query('limit') limit?: string) {
    return this.statisticsService.getTopUniversitiesByEmployment(limitOf(limit, 10))
  }

  @Get('rankings/salary')
  getSalaryRanking(@Query('limit') limit?: string) {
    return this.statisticsService.getSalaryRanking(limitOf(limit, 20))
  }

  @Get('rankings/employment')
  getEmploymentRanking(@Query('limit') limit?: string) {
    return this.statisticsService.getEmploymentRanking(limitOf(limit, 20))
  }

  @Get('rankings/completion')
  getCompletionRanking(@Query('limit') limit?: string) {
    return this.statisticsService.getCompletionRanking(limitOf(limit, 20))
  }

  @Get('compare')
  comparePrograms(@Query('ids') ids: string) {
    const programIds =
      ids
        ?.split(',')
        .map((id) => parseInt(id.trim()))
        .filter(Boolean)
        .slice(0, 4) ?? []
    return this.statisticsService.comparePrograms(programIds)
  }
}
