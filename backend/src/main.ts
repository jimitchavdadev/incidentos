import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { startTelemetry, stopTelemetry } from './telemetry';

async function bootstrap(): Promise<void> {
  startTelemetry();
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3100'],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableShutdownHooks();

  const port = Number(process.env.API_PORT || 4100);
  await app.listen(port);
  logger.log(`IncidentOS API listening on http://localhost:${port}/api`);

  process.on('SIGTERM', async () => {
    await stopTelemetry();
    await app.close();
  });
}

bootstrap();
