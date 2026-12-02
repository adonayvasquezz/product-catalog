import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthUser } from '../auth/auth-user.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductResponse, productWithCategory, toProductResponse } from './product-response.js';
import { ProductInput } from './products.schemas.js';

/** Reglas de negocio de los productos (PDF §6, HU-02). */
@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<ProductResponse[]> {
    const products = await this.prisma.product.findMany({ ...productWithCategory, orderBy: { id: 'asc' } });
    return products.map(toProductResponse);
  }

  async findOne(id: number): Promise<ProductResponse> {
    const product = await this.prisma.product.findUnique({ ...productWithCategory, where: { id } });
    if (!product) throw productNotFound(id);
    return toProductResponse(product);
  }

  /** La auditoría la fija la API con el usuario del token y la hora UTC (docs/decisiones/0025). */
  async create(input: ProductInput, user: AuthUser): Promise<ProductResponse> {
    await this.checkSubCategory(input);
    const now = new Date();
    try {
      const product = await this.prisma.product.create({
        ...productWithCategory,
        data: {
          upcCode: input.upcCode,
          upcDescription: input.upcDescription ?? null,
          subCategoryCode: input.subCategoryCode,
          dateAdded: now,
          updatedDate: now,
          addedBy: user.email,
          modifiedBy: user.email,
        },
      });
      return toProductResponse(product);
    } catch (error) {
      throw translateDbError(error, input);
    }
  }

  /** PATCH: un opcional que no viene (undefined) no se modifica (docs/decisiones/0028). */
  async update(id: number, input: ProductInput, user: AuthUser): Promise<ProductResponse> {
    await this.checkSubCategory(input);
    try {
      const product = await this.prisma.product.update({
        ...productWithCategory,
        where: { id },
        data: {
          upcCode: input.upcCode,
          upcDescription: input.upcDescription,
          subCategoryCode: input.subCategoryCode,
          updatedDate: new Date(),
          modifiedBy: user.email,
        },
      });
      return toProductResponse(product);
    } catch (error) {
      throw translateDbError(error, input, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.product.delete({ where: { id } });
    } catch (error) {
      throw translateDbError(error, undefined, id);
    }
  }

  /** PDF §6: la subcategoría debe existir y pertenecer a la categoría indicada. */
  private async checkSubCategory({ categoryCode, subCategoryCode }: ProductInput): Promise<void> {
    const subCategory = await this.prisma.subCategory.findUnique({ where: { code: subCategoryCode } });
    if (!subCategory) {
      throw new BadRequestException([`subCategoryCode: la subcategoría ${subCategoryCode} no existe`]);
    }
    if (subCategory.categoryCode !== categoryCode) {
      throw new BadRequestException([
        `subCategoryCode: la subcategoría ${subCategoryCode} pertenece a la categoría ${subCategory.categoryCode}, no a ${categoryCode}`,
      ]);
    }
  }
}

function productNotFound(id: number): NotFoundException {
  return new NotFoundException(`El producto ${id} no existe`);
}

/**
 * El UPC único y la existencia del producto los garantiza la BD en la misma operación
 * (sin consultar antes, que fallaría con dos peticiones simultáneas): aquí solo se traducen sus errores.
 */
function translateDbError(error: unknown, input?: ProductInput, id?: number): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002' && input) return new ConflictException(`upcCode: el código ${input.upcCode} ya existe`);
    if (error.code === 'P2025' && id !== undefined) return productNotFound(id);
  }
  return error;
}
