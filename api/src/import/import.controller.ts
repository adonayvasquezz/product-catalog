import { Controller, HttpCode, Post } from '@nestjs/common';
import { ImportService, ImportSummary } from './import.service.js';

@Controller('load')
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  /** POST /load: carga inicial del CSV. Sin token, como permite el PDF (docs/decisiones/0015). */
  @Post()
  @HttpCode(200)
  load(): Promise<ImportSummary> {
    return this.importService.loadCsv();
  }
}
