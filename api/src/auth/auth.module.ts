import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { config } from '../config.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { InitialUsers } from './initial-users.js';
import { RolesGuard } from './roles.guard.js';

/**
 * Login y protección de toda la API. Los guards globales corren en este orden:
 * primero el token (401) y después el rol (403).
 */
@Module({
  imports: [
    PrismaModule,
    // Un único secreto, solo de la API, y tokens de 8 horas (docs/decisiones/0032).
    JwtModule.register({
      secret: config.jwtSecret,
      signOptions: { algorithm: 'HS256', expiresIn: config.jwtExpiresIn },
      verifyOptions: { algorithms: ['HS256'] },
    }),
    // Límite de intentos de login por IP (docs/decisiones/0033). Solo se aplica donde se use ThrottlerGuard.
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 10 }],
      errorMessage: 'Demasiados intentos de inicio de sesión. Espera un minuto e inténtalo de nuevo.',
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    InitialUsers,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
