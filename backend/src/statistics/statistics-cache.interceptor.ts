import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { Observable } from 'rxjs'

/**
 * Adds a short public cache header to statistics responses. The data changes about once a
 * year, so browsers and CDNs can safely keep a response for five minutes.
 */
@Injectable()
export class StatisticsCacheInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const response = context.switchToHttp().getResponse()
    response.set('Cache-Control', 'public, max-age=300')
    return next.handle()
  }
}
