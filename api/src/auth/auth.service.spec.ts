import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { hashPassword } from './password.js';

const SECRET = 'secreto-de-prueba-con-al-menos-32-caracteres';

async function setup() {
  const admin = { id: 1, email: 'admin@prueba.local', role: 'admin', passwordHash: await hashPassword('Admin123!') };
  const prisma = {
    user: { findUnique: vi.fn(({ where }) => Promise.resolve(where.email === admin.email ? admin : null)) },
  };
  const jwt = new JwtService({ secret: SECRET, signOptions: { algorithm: 'HS256', expiresIn: '8h' } });
  return { prisma, jwt, service: new AuthService(prisma as unknown as PrismaService, jwt) };
}

describe('AuthService.login', () => {
  it('devuelve un JWT HS256 con el rol, válido 8 horas (HU-03 #1)', async () => {
    const { jwt, service } = await setup();

    const { accessToken } = await service.login('admin@prueba.local', 'Admin123!');

    const payload = await jwt.verifyAsync(accessToken, { algorithms: ['HS256'] });
    expect(payload).toMatchObject({ sub: 1, email: 'admin@prueba.local', role: 'admin' });
    expect(payload.exp - payload.iat).toBe(8 * 60 * 60);
  });

  it('acepta el correo con mayúsculas o espacios', async () => {
    const { prisma, service } = await setup();

    await service.login('  Admin@Prueba.LOCAL ', 'Admin123!');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'admin@prueba.local' } });
  });

  it('responde 401 con el mismo mensaje si la contraseña es incorrecta o el usuario no existe', async () => {
    const { service } = await setup();
    const message = 'Usuario o contraseña incorrectos';

    await expect(service.login('admin@prueba.local', 'mala')).rejects.toThrow(new UnauthorizedException(message));
    await expect(service.login('nadie@prueba.local', 'Admin123!')).rejects.toThrow(new UnauthorizedException(message));
  });
});
