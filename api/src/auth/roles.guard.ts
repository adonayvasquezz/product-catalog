import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../generated/prisma/enums.js';
import { ROLES } from './auth.decorators.js';
import { AuthRequest } from './auth-user.js';

/** Guard global que corre después de AuthGuard: aplica @Roles(...) de cada ruta (403). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles) return true;

    const { user } = context.switchToHttp().getRequest<AuthRequest>();
    if (user && roles.includes(user.role)) return true;
    throw new ForbiddenException(`Esta acción requiere el rol ${roles.join(' o ')}`);
  }
}
