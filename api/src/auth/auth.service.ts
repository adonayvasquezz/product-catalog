import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthUser } from './auth-user.js';
import { hashPassword, verifyPassword } from './password.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /**
   * HU-03: devuelve un JWT HS256 con el rol, sin expiración (docs/decisiones/0024).
   * Se firma con el secreto que envió el cliente (riesgo aceptado: docs/decisiones/0020).
   * Los mensajes dicen qué dato está mal, como pide HU-03 #2 (docs/decisiones/0021).
   */
  async login(username: string, password: string, secret: string): Promise<{ accessToken: string }> {
    const user = await this.prisma.user.findUnique({ where: { email: normalizeEmail(username) } });
    if (!user) throw new UnauthorizedException(`El usuario ${username} no existe`);
    if (!(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('La contraseña es incorrecta');
    }

    const payload: AuthUser = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: await this.jwt.signAsync(payload, { secret, algorithm: 'HS256' }) };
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

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
