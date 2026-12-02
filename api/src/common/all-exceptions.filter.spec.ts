import { ArgumentsHost, Logger, NotFoundException } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

function fakeHost() {
  const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  const host = { switchToHttp: () => ({ getResponse: () => response }) } as unknown as ArgumentsHost;
  return { host, response };
}

describe('AllExceptionsFilter', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  it('responde los errores esperados tal cual', () => {
    const { host, response } = fakeHost();
    new AllExceptionsFilter(true).catch(new NotFoundException('El producto 9 no existe'), host);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'El producto 9 no existe' }));
  });

  it('incluye el detalle técnico de un error inesperado si está activado', () => {
    const { host, response } = fakeHost();
    new AllExceptionsFilter(true).catch(new Error('conexión rechazada'), host);

    expect(response.status).toHaveBeenCalledWith(500);
    const body = response.json.mock.calls[0][0];
    expect(body.errorId).toBeDefined();
    expect(body.detail.message).toBe('conexión rechazada');
  });

  it('oculta el detalle si está desactivado, pero deja el errorId', () => {
    const { host, response } = fakeHost();
    new AllExceptionsFilter(false).catch(new Error('conexión rechazada'), host);

    const body = response.json.mock.calls[0][0];
    expect(body.errorId).toBeDefined();
    expect(body.detail).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('conexión rechazada');
  });
});
