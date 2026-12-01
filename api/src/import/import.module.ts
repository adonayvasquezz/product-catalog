import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ImportController } from './import.controller.js';
import { ImportService } from './import.service.js';

/** Carga inicial del CSV: POST /load. */
@Module({
  imports: [PrismaModule],
  controllers: [ImportController],
  providers: [ImportService],
})
export class ImportModule {}
