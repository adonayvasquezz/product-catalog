import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Public } from './auth.decorators.js';
import { AuthGuard } from './auth.guard.js';

const SECRET = 'secreto-de-prueba-con-al-menos-32-caracteres';
const jwt = new JwtService({ secret: SECRET, signOptions: { algorithm: 'HS256' }, verifyOptions: { algorithms: ['HS256'] } });
const guard = new AuthGuard(jwt, new Reflector());

class FakeController {
  @Public()
  open() {}

  closed() {}
}

interface FakeRequest {
  method: string;
  headers?: Record<string, string>;
  body?: Record<string, unknown>;
  user?: unknown;
}

function contextFor(request: FakeRequest, handler: 'open' | 'closed' = 'closed'): ExecutionContext {
  // El mismo objeto, para poder revisar después lo que el guard dejó en él (request.user).
  Object.assign(request, { header: (name: string) => request.headers?.[name.toLowerCase()] });
  return {
    getHandler: () => FakeController.prototype[handler],
    getClass: () => FakeController,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

const token = () => jwt.signAsync({ sub: 1, email: 'admin@prueba.local', role: 'admin' });

// HU-03 #3: sin token o con un token inválido, 401. PDF §7: token en el header en GET y en el body al escribir.
describe('AuthGuard', () => {
  it('deja pasar una ruta pública sin token', async () => {
    await expect(guard.canActivate(contextFor({ method: 'POST' }, 'open'))).resolves.toBe(true);
  });

  it('responde 401 a un GET sin token', async () => {
    await expect(guard.canActivate(contextFor({ method: 'GET' }))).rejects.toThrow(UnauthorizedException);
  });

  it('acepta un GET con el token en Authorization: Bearer', async () => {
    const request: FakeRequest = { method: 'GET', headers: { authorization: `Bearer ${await token()}` } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.user).toMatchObject({ role: 'admin' });
  });

  it('acepta una escritura con el token en el body y lo quita del body', async () => {
    const request: FakeRequest = { method: 'POST', body: { token: await token(), upcCode: '123456789012' } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.body).toEqual({ upcCode: '123456789012' });
  });

  it('responde 401 a una escritura con el token en el header en lugar del body', async () => {
    const request: FakeRequest = { method: 'POST', headers: { authorization: `Bearer ${await token()}` }, body: {} };
    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(UnauthorizedException);
  });

  it('responde 401 a un token firmado con otro secreto', async () => {
    const forged = await new JwtService({ secret: 'otro-secreto-de-al-menos-treinta-y-dos-caracteres' }).signAsync({
      sub: 999,
      role: 'admin',
    });
    const request: FakeRequest = { method: 'GET', headers: { authorization: `Bearer ${forged}` } };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(UnauthorizedException);
  });
});
