import { Module } from '@nestjs/common'
import { NewsController } from './news.controller'
import { NewsService } from './news.service'

/** News and events of universities ("aktualności" and "wydarzenia"). */
@Module({
  controllers: [NewsController],
  providers: [NewsService],
})
export class NewsModule {}
