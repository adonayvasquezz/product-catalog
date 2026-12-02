import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthUser } from './auth-user.js';
import { hashPassword, verifyPassword } from './password.js';

/** Un único mensaje para usuario inexistente y contraseña incorrecta (docs/decisiones/0033). */
const INVALID_CREDENTIALS = 'Usuario o contraseña incorrectos';

@Injectable()
export class AuthService {
  /** Hash de una contraseña cualquiera, para tardar lo mismo cuando el usuario no existe. */
  private readonly dummyHash = hashPassword('contraseña-de-relleno');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /** HU-03: devuelve un JWT HS256 con el rol, válido 8 horas (docs/decisiones/0032). */
  async login(username: string, password: string): Promise<{ accessToken: string }> {
    const user = await this.prisma.user.findUnique({ where: { email: normalizeEmail(username) } });
    // Se verifica siempre una contraseña, exista o no el usuario: la demora no revela qué correos existen.
    const valid = await verifyPassword(password, user?.passwordHash ?? (await this.dummyHash));
    if (!user || !valid) throw new UnauthorizedException(INVALID_CREDENTIALS);

    const payload: AuthUser = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: await this.jwt.signAsync(payload) };
  }

  /** Para soporte: asigna una contraseña nueva (docs/decisiones/0013). Se usa desde src/cli/reset-password.ts. */
  async resetPassword(email: string, password: string): Promise<void> {
    const { count } = await this.prisma.user.updateMany({
      where: { email: normalizeEmail(email) },
      data: { passwordHash: await hashPassword(password) },
    });
    if (count === 0) throw new NotFoundException(`El usuario ${email} no existe`);
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
