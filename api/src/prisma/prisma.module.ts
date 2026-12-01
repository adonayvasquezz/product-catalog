import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** Los módulos que usan la base de datos importan este módulo. */
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
