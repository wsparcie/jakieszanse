import { Module } from '@nestjs/common'
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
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
  // ThrottlerModule alone limits nothing; the guard applies the limit to every route.
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // Counts every request for the Prometheus 5xx / latency metrics.
    { provide: APP_INTERCEPTOR, useClass: MetricsInterceptor },
  ],
})
export class AppModule {}
