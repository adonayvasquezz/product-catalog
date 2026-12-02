import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC } from './auth.decorators.js';
import { AuthRequest, AuthUser } from './auth-user.js';

/**
 * Guard global: toda ruta exige un token válido (401), salvo las marcadas con @Public().
 *
 * RIESGO DE SEGURIDAD ACEPTADO (docs/decisiones/0020): el token se valida con el secreto que
 * envía el cliente en X-Jwt-Secret, como exige el PDF. Cualquiera puede fabricar un token válido.
 * Antes de desplegar, validar solo con un secreto propio del servidor.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = readToken(request);
    if (!token) throw new UnauthorizedException(missingTokenMessage(request));

    const secret = request.header('x-jwt-secret');
    if (!secret) throw new UnauthorizedException('Falta el header X-Jwt-Secret');

    try {
      request.user = await this.jwt.verifyAsync<AuthUser>(token, { secret, algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedException('El token no es válido');
    }
    return true;
  }
}

/**
 * PDF §7 (docs/decisiones/0022): en las consultas el token va en Authorization: Bearer;
 * al crear, editar y eliminar, en el campo `token` del body.
 */
function readToken(request: AuthRequest): string | undefined {
  if (isQuery(request)) {
    const [scheme, token] = request.header('authorization')?.split(' ') ?? [];
    return scheme === 'Bearer' ? token : undefined;
  }

  const body = request.body as Record<string, unknown> | undefined;
  const token = body?.token;
  // El token no es un dato del producto: se quita para que no llegue a la validación ni a la BD.
  if (body) delete body.token;
  return typeof token === 'string' ? token : undefined;
}

function missingTokenMessage(request: AuthRequest): string {
  return isQuery(request)
    ? 'Falta el token en el header Authorization: Bearer'
    : 'Falta el token en el campo token del body';
}

function isQuery(request: AuthRequest): boolean {
  return request.method === 'GET' || request.method === 'HEAD';
}
