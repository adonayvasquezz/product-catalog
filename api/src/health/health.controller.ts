import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Public } from '../auth/auth.decorators.js';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * HU-E2: estado de la API y de la base de datos. Público, para que lo use el healthcheck de
 * docker-compose (docs/decisiones/0036). 200 si todo responde; 503 si la BD no responde.
 */
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async check() {
    const timestamp = new Date().toISOString();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({ status: 'error', api: 'ok', database: 'error', timestamp });
    }
    return { status: 'ok', api: 'ok', database: 'ok', timestamp };
  }
}
