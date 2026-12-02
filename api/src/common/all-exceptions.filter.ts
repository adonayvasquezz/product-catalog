import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';

/**
 * Filtro global de errores (HU-02 #10, docs/decisiones/0026):
 * - Errores esperados (400, 401, 403, 404, 409): se responden tal cual.
 * - Errores inesperados: 500, siempre registrados completos en el log con un errorId.
 *   El detalle técnico solo va en la respuesta si showDetails es true (ERROR_DETAILS del .env).
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ErrorInesperado');

  constructor(private readonly showDetails: boolean) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      response.status(status).json(typeof body === 'string' ? { statusCode: status, message: body } : body);
      return;
    }

    const error = exception instanceof Error ? exception : new Error(String(exception));
    const errorId = randomUUID();
    this.logger.error(`${errorId} ${error.stack ?? error.message}`);

    response.status(500).json({
      statusCode: 500,
      error: 'Internal Server Error',
      message: `Error inesperado. Código para soporte: ${errorId}`,
      errorId,
      ...(this.showDetails ? { detail: { name: error.name, message: error.message, stack: error.stack } } : {}),
    });
  }
}
