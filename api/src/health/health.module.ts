import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { HealthController } from './health.controller.js';

/** GET /health (HU-E2). */
@Module({
  imports: [PrismaModule],
  controllers: [HealthController],
})
export class HealthModule {}
