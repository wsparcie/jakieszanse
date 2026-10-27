import { Module } from '@nestjs/common'
import { ElaImportService } from './ela-import.service'

@Module({
  providers: [ElaImportService],
  exports: [ElaImportService],
})
export class ElaModule {}
