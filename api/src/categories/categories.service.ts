import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

/** Consulta de solo lectura para llenar los formularios (el CRUD de categorías está fuera del alcance, PDF §6). */
@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({ orderBy: { code: 'asc' } });
  }

  async findSubCategories(categoryCode: string) {
    const category = await this.prisma.category.findUnique({ where: { code: categoryCode } });
    if (!category) throw new NotFoundException(`La categoría ${categoryCode} no existe`);
    return this.prisma.subCategory.findMany({ where: { categoryCode }, orderBy: { code: 'asc' } });
  }
}
