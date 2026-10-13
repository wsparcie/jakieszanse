import { Module } from '@nestjs/common'
import { MaturaController } from './matura.controller'
import { MaturaService } from './matura.service'

@Module({
  controllers: [MaturaController],
  providers: [MaturaService],
  exports: [MaturaService],
})
export class MaturaModule {}
