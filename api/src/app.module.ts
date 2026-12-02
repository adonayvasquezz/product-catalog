import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ImportModule } from './import/import.module.js';

/** Módulo raíz: reúne los módulos de la API. Cada uno se describe en docs/arquitectura.md. */
@Module({
  imports: [AuthModule, ImportModule, CategoriesModule],
})
export class AppModule {}
