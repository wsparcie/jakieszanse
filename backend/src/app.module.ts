import { Module } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { ScheduleModule } from '@nestjs/schedule'
import { TerminusModule } from '@nestjs/terminus'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { UniversitiesModule } from './universities/universities.module'
import { FieldsOfStudyModule } from './fields-of-study/fields-of-study.module'
import { MaturaModule } from './matura/matura.module'
import { StatisticsModule } from './statistics/statistics.module'
import { ElaModule } from './ela/ela.module'
import { NewsModule } from './news/news.module'
import { AiModule } from './ai/ai.module'
import { MetricsModule } from './metrics/metrics.module'
import { MetricsInterceptor } from './metrics/metrics.interceptor'
import { SecurityLogFilter } from './common/security-log.filter'
import { SeoModule } from './seo/seo.module'
import { AppController } from './app.controller'
import { AppService } from './app.service'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    ScheduleModule.forRoot(),
    TerminusModule,
    PrismaModule,
    AuthModule,
    UsersModule,
    UniversitiesModule,
    FieldsOfStudyModule,
    MaturaModule,
    StatisticsModule,
    ElaModule,
    NewsModule,
    AiModule,
    MetricsModule,
    SeoModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Counts every request for the Prometheus 5xx / latency metrics.
    { provide: APP_INTERCEPTOR, useClass: MetricsInterceptor },
    // Audit trail for 401/403/429 (failed logins, authz failures, rate limits).
    { provide: APP_FILTER, useClass: SecurityLogFilter },
  ],
})
export class AppModule {}
