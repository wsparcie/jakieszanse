import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { AiService, AI_DISCLAIMER } from './ai.service'
import { ChatDto, CompareDto, GuideDto } from './dto/ai.dto'

// Every call costs Gemini quota: signed-in users only, and a low rate limit.
@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 10, ttl: 60000 } })
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('guide')
  getStudyGuide(@Request() req: any, @Body() body: GuideDto) {
    return this.aiService
      .getStudyGuide({ ...body, userId: req.user.userId })
      .then((text) => ({ text, disclaimer: AI_DISCLAIMER }))
  }

  @Post('compare')
  compareFields(@Request() req: any, @Body() body: CompareDto) {
    return this.aiService
      .compareFields(body.fieldSlugs, req.user.userId)
      .then((text) => ({ text, disclaimer: AI_DISCLAIMER }))
  }

  @Post('chat')
  chat(@Request() req: any, @Body() body: ChatDto) {
    return this.aiService
      .chat(body.messages, req.user.userId)
      .then((text) => ({ text, disclaimer: AI_DISCLAIMER }))
  }
}
