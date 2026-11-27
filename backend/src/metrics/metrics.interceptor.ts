import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { Observable } from 'rxjs'
import { finalize } from 'rxjs/operators'
import { MetricsService } from './metrics.service'

/**
 * Records every HTTP request for the Prometheus counters. The route label uses the
 * Express route pattern (e.g. /api/v1/fields/:slug) to keep cardinality low.
 */
@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metrics: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp()
    const request = http.getRequest()
    const response = http.getResponse()
    const start = process.hrtime.bigint()

    return next.handle().pipe(
      finalize(() => {
        const seconds = Number(process.hrtime.bigint() - start) / 1e9
        const route = request.route?.path ?? request.path ?? 'unknown'
        const labels = { method: request.method, route, status: String(response.statusCode ?? 0) }
        this.metrics.httpRequestsTotal.inc(labels)
        this.metrics.httpRequestDuration.observe(labels, seconds)
      }),
    )
  }
}
