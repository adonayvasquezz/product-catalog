import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword } from './password.js';

/** Usuarios de la prueba (PDF §7). Son credenciales de prueba, publicadas en el README. */
const INITIAL_USERS = [
  { email: 'admin@prueba.local', password: 'Admin123!', role: UserRole.admin },
  { email: 'manager@prueba.local', password: 'Manager123!', role: UserRole.manager },
];

/**
 * Crea los usuarios iniciales al arrancar, solo si faltan: así existen antes de la carga del CSV,
 * que exige un token de admin (docs/decisiones/0035). Una contraseña cambiada por soporte se respeta.
 */
@Injectable()
export class InitialUsers implements OnApplicationBootstrap {
  private readonly logger = new Logger(InitialUsers.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    const users = await Promise.all(
      INITIAL_USERS.map(async ({ email, role, password }) => ({ email, role, passwordHash: await hashPassword(password) })),
    );
    const { count } = await this.prisma.user.createMany({ data: users, skipDuplicates: true });
    if (count > 0) this.logger.log(`Usuarios iniciales creados: ${count}`);
  }
}
