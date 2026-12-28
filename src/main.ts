import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import {Logger, ValidationPipe} from "@nestjs/common";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(new Logger(process.env.SERVICE_NAME || 'API-Gateway'));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT ?? 3000);

  console.log(`${process.env.SERVICE_NAME} running on port ${process.env.PORT}`);

}
await bootstrap();
