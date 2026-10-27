import { Controller, Post, Body, UseGuards } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { AiService } from './ai.service'

// Every call costs Gemini quota: signed-in users only, and a low rate limit.
@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 10, ttl: 60000 } })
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
