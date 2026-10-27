import { Controller, Get, Query } from '@nestjs/common'
import { NewsService } from './news.service'
import { QueryUpdatesDto } from './dto/query-updates.dto'

@Controller()
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('news')
  findNews(@Query() query: QueryUpdatesDto) {
    return this.newsService.findNews(query)
  }

  @Get('events')
  findEvents(@Query() query: QueryUpdatesDto) {
    return this.newsService.findEvents(query)
  }
}
