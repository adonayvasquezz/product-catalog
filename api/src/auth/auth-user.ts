import type { Request } from 'express';
import { UserRole } from '../generated/prisma/enums.js';

/** Lo que lleva el token (PDF §7: incluye el rol del usuario). */
export interface AuthUser {
  sub: number;
  email: string;
  role: UserRole;
}

/** Request que ya pasó por el guard de autenticación. */
export interface AuthRequest extends Request {
  user?: AuthUser;
}
