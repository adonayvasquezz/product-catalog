import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { config } from './config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // PDF (HU-03, notas): aceptar peticiones desde cualquier origen (docs/decisiones/0024).
  app.enableCors();
  await app.listen(config.port);
}
await bootstrap();
