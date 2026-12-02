import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from './auth.decorators.js';
import type { AuthUser } from './auth-user.js';
import { RolesGuard } from './roles.guard.js';

/** Un controlador de mentira: una ruta de escritura (solo admin) y una de consulta. */
class FakeController {
  @Roles('admin')
  write() {}

  read() {}
}

function contextFor(handler: 'write' | 'read', user: AuthUser): ExecutionContext {
  return {
    getHandler: () => FakeController.prototype[handler],
    getClass: () => FakeController,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

// HU-03 #5 y HU-04 #4: el manager solo consulta; si intenta escribir, 403.
describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());
  const admin: AuthUser = { sub: 1, email: 'admin@prueba.local', role: 'admin' };
  const manager: AuthUser = { sub: 2, email: 'manager@prueba.local', role: 'manager' };

  it('deja escribir al admin', () => {
    expect(guard.canActivate(contextFor('write', admin))).toBe(true);
  });

  it('responde 403 si el manager intenta escribir', () => {
    expect(() => guard.canActivate(contextFor('write', manager))).toThrow(ForbiddenException);
  });

  it('deja consultar al manager', () => {
    expect(guard.canActivate(contextFor('read', manager))).toBe(true);
  });
});
