import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../generated/prisma/enums.js';

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

/** Abre una ruta sin token. Todas las demás lo exigen (docs/decisiones/0019). */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Limita una ruta a ciertos roles, p. ej. @Roles('admin') en las escrituras. Si no se cumple: 403. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES, roles);
