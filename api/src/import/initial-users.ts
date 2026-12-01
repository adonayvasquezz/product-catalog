import { UserRole } from '../generated/prisma/enums.js';

/** Usuarios que crea la carga inicial (PDF §7). Son credenciales de prueba, publicadas en el README. */
export const INITIAL_USERS = [
  { email: 'admin@prueba.local', password: 'Admin123!', role: UserRole.admin },
  { email: 'manager@prueba.local', password: 'Manager123!', role: UserRole.manager },
];
