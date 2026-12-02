import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/auth.decorators.js';
import type { AuthUser } from '../auth/auth-user.js';
import type { ProductResponse } from './product-response.js';
import { productIdSchema, productInputSchema } from './products.schemas.js';
import type { ProductInput } from './products.schemas.js';
import { ProductsService } from './products.service.js';

/**
 * Todas las rutas requieren token. Crear, editar y eliminar: solo admin (el manager recibe 403).
 * Contrato completo: docs/decisiones/0028-contrato-de-la-api-de-productos.md
 */
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(): Promise<ProductResponse[]> {
    return this.productsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: productIdSchema }) id: number): Promise<ProductResponse> {
    return this.productsService.findOne(id);
  }

  @Roles('admin')
  @Post()
  create(
    @Body({ schema: productInputSchema }) input: ProductInput,
    @CurrentUser() user: AuthUser,
  ): Promise<ProductResponse> {
    return this.productsService.create(input, user);
  }

  @Roles('admin')
  @Patch(':id')
  update(
    @Param('id', { schema: productIdSchema }) id: number,
    @Body({ schema: productInputSchema }) input: ProductInput,
    @CurrentUser() user: AuthUser,
  ): Promise<ProductResponse> {
    return this.productsService.update(id, input, user);
  }

  /** DELETE en lugar del GET /products/:id/delete del PDF (docs/decisiones/0023). */
  @Roles('admin')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', { schema: productIdSchema }) id: number): Promise<void> {
    return this.productsService.remove(id);
  }
}
