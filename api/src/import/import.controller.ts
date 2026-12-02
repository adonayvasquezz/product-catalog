import { Controller, HttpCode, Post } from '@nestjs/common';
import { Roles } from '../auth/auth.decorators.js';
import { ImportService, ImportSummary } from './import.service.js';

@Controller('load')
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  /**
   * POST /load: carga del CSV. Solo admin, con el token en el body como toda escritura
   * (docs/decisiones/0035). Los usuarios ya existen: la API los crea al arrancar.
   */
  @Roles('admin')
  @Post()
  @HttpCode(200)
  load(): Promise<ImportSummary> {
    return this.importService.loadCsv();
  }
}
