import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import helmet from 'helmet'
import * as compression from 'compression'

async function bootstrap() {
  // JwtModule has no fallback secret: refuse to start rather than fail at the first login.
  if (process.env.NODE_ENV === 'production' && (process.env.JWT_SECRET ?? '').length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production')
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule)

  // Requests arrive through NPM and the frontend's nginx: take the client address from
  // X-Forwarded-For (two proxy hops) so the rate limit counts clients, not the proxy.
  app.set('trust proxy', 2)

  // Security
  app.use(helmet())
  app.use(compression())

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  )

  // Global prefix
  app.setGlobalPrefix('api/v1')

  const port = process.env.PORT || 3000
  await app.listen(port)
  console.log(`🚀 Application running on: http://localhost:${port}/api/v1`)
}

bootstrap()
