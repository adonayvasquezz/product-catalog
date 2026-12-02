import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { HealthModule } from './health/health.module.js';
import { ImportModule } from './import/import.module.js';
import { ProductsModule } from './products/products.module.js';

/** Módulo raíz: reúne los módulos de la API. Cada uno se describe en docs/arquitectura.md. */
@Module({
  imports: [AuthModule, ImportModule, CategoriesModule, ProductsModule, HealthModule],
})
export class AppModule {}
