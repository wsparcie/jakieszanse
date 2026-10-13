import { Controller, Post, Body } from '@nestjs/common'
import { AiService } from './ai.service'

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('guide')
  getStudyGuide(
    @Body()
    body: {
      fieldName: string
      universityName?: string
      userMaturaScores?: Array<{ subject: string; score: number }>
      employmentStats?: any
    },
  ) {
    return this.aiService.getStudyGuide(body).then((text) => ({ text }))
  }

  @Post('compare')
  compareFields(@Body() body: { fieldNames: string[] }) {
    return this.aiService
      .compareFields(body.fieldNames)
      .then((text) => ({ text }))
  }

  @Post('chat')
  chat(
    @Body()
    body: {
      messages: Array<{ role: 'user' | 'assistant'; content: string }>
    },
  ) {
    return this.aiService.chat(body.messages).then((text) => ({ text }))
  }
}
