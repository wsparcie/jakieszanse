import { Module } from '@nestjs/common'
import { ElaImportService } from './ela-import.service'
import { MetricsModule } from '../metrics/metrics.module'

@Module({
  imports: [MetricsModule],
  providers: [ElaImportService],
  exports: [ElaImportService],
})
export class ElaModule {}
