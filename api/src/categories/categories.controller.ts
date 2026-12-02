import { Controller, Get, Param } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';

/** Requiere token; admin y manager pueden consultar. */
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /** GET /categories → [{ code }] */
  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  /** GET /categories/:categoryCode/subcategories → [{ code, categoryCode }], o 404 si la categoría no existe. */
  @Get(':categoryCode/subcategories')
  findSubCategories(@Param('categoryCode') categoryCode: string) {
    return this.categoriesService.findSubCategories(categoryCode);
  }
}
