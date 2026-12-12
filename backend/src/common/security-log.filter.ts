import { ArgumentsHost, Catch, HttpException, Logger } from '@nestjs/common'
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core'

/**
 * Audit trail for security-relevant rejections. The default Nest exceptions
 * (UnauthorizedException, ForbiddenException, ThrottlerException) and the stock
 * JwtAuthGuard reject silently, so failed logins, JWT authorization failures and
 * rate-limit rejections previously left no trace. This filter logs those (401/403/429)
 * with the method, route pattern, client IP and user agent, plus the targeted e-mail on
 * auth routes (never the password or any other body field). Response behaviour is
 * unchanged: it delegates to the default handler.
 *
 * Scope is limited to HttpException so it never interferes with PrismaExceptionFilter,
 * which handles non-HTTP provider errors.
 */
@Catch(HttpException)
export class SecurityLogFilter extends BaseExceptionFilter {
  private readonly logger = new Logger('Security')

  constructor(adapterHost: HttpAdapterHost) {
    super(adapterHost.httpAdapter)
  }

  catch(exception: HttpException, host: ArgumentsHost): void {
    const status = exception.getStatus()
    if (status === 401 || status === 403 || status === 429) {
      const req = host.switchToHttp().getRequest()
      const method = req.method
      const route = req.route?.path ?? req.path ?? 'unknown'
      const ip = req.ip
      const userAgent = req.headers?.['user-agent'] ?? '-'
      // The identity under attack is useful for per-account throttling; read it only on
      // auth routes and never log the password or any other field from the body.
      const email =
        String(route).includes('auth') && typeof req.body?.email === 'string'
          ? req.body.email
          : undefined
      this.logger.warn(
        `security_event status=${status} method=${method} route=${route} ip=${ip}` +
          `${email ? ` email=${email}` : ''} ua="${userAgent}"`,
      )
    }
    super.catch(exception, host)
  }
}
