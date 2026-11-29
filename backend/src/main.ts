import { NestFactory } from '@nestjs/core'
import { BadRequestException, Logger, ValidationError, ValidationPipe } from '@nestjs/common'
import { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import { PrismaExceptionFilter } from './common/prisma-exception.filter'
import helmet from 'helmet'
import * as compression from 'compression'

const logger = new Logger('Bootstrap')

async function bootstrap() {
  if (process.env.NODE_ENV === 'production' && (process.env.JWT_SECRET ?? '').length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production')
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule)

  app.set('trust proxy', 2)

  app.use(helmet())
  app.use(compression())

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors: ValidationError[]) => {
        logger.warn(`Validation failed: ${JSON.stringify(errors.map((e) => ({ property: e.property, constraints: Object.keys(e.constraints ?? {}) })))}`)
        return new BadRequestException('Validation failed')
      },
    }),
  )

  app.useGlobalFilters(new PrismaExceptionFilter())

  app.setGlobalPrefix('api/v1')

  const port = process.env.PORT || 3000
  await app.listen(port)
  console.log(`🚀 Application running on: http://localhost:${port}/api/v1`)
}

bootstrap()
