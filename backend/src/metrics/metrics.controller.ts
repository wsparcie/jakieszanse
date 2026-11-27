import { Controller, Get, Res, Headers, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { Response } from 'express'
import { MetricsService } from './metrics.service'

@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get()
  async getMetrics(@Res() res: Response, @Headers('authorization') authorization?: string) {
    const token = process.env.METRICS_TOKEN
    if (process.env.NODE_ENV === 'production' && !token) {
      throw new NotFoundException()
    }
    if (token) {
      const expected = `Bearer ${token}`
      if (authorization !== expected) {
        throw new UnauthorizedException()
      }
    }
    res.set('Content-Type', this.metricsService.getContentType())
    res.end(await this.metricsService.getMetrics())
  }
}
