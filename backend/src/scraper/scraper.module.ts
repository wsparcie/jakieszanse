import { Module } from '@nestjs/common'
import { ElaScraperService } from './ela.scraper'

@Module({
  providers: [ElaScraperService],
  exports: [ElaScraperService],
})
export class ScraperModule {}
