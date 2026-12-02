import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';
import { config } from './config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Solo el origen del Front puede llamar a la API desde el navegador (docs/decisiones/0034).
  app.enableCors({ origin: config.corsOrigin });
  // Valida los parámetros que declaran un esquema de zod: @Body({ schema }) (docs/decisiones/0027).
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  // Errores 500 con o sin detalle técnico según ERROR_DETAILS (docs/decisiones/0026 y 0034).
  app.useGlobalFilters(new AllExceptionsFilter(config.errorDetails));
  await app.listen(config.port);
}
await bootstrap();
