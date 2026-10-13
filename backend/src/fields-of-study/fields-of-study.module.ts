import { Module } from '@nestjs/common'
import { FieldsOfStudyController } from './fields-of-study.controller'
import { FieldsOfStudyService } from './fields-of-study.service'

@Module({
  controllers: [FieldsOfStudyController],
  providers: [FieldsOfStudyService],
  exports: [FieldsOfStudyService],
})
export class FieldsOfStudyModule {}
