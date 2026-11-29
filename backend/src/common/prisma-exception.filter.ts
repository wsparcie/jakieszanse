import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { Response } from 'express'

/**
 * Turns Prisma engine errors (out-of-range integers, unknown invocation failures, etc.)
 * into a 400 instead of an unhandled 500. Validation elsewhere stops most of these from
 * reaching the engine; this is a safety net so a malformed value can never crash a request.
 */
@Catch(Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientUnknownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name)

  catch(exception: Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientUnknownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()

    let status = HttpStatus.BAD_REQUEST
    let message = 'Invalid request'

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT
        message = 'Resource already exists'
      } else if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND
        message = 'Resource not found'
      }
    }

    this.logger.error(`${exception.name} (${(exception as any).code ?? 'unknown'}): ${exception.message}`)
    response.status(status).json({ statusCode: status, message })
  }
}
