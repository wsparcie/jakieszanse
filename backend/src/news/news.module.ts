import { Module } from '@nestjs/common'
import { NewsController } from './news.controller'
import { NewsService } from './news.service'
import { NewsImportService } from './news-import.service'

@Module({
  controllers: [NewsController],
  providers: [NewsService, NewsImportService],
})
export class NewsModule {}
