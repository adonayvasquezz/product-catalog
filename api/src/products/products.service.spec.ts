import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { Prisma } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from './products.service.js';

const admin: AuthUser = { sub: 1, email: 'admin@prueba.local', role: 'admin' };
const input = { upcCode: '123456789012', categoryCode: 'BEB', subCategoryCode: 'BEB-AGU', upcDescription: 'Agua' };
const savedProduct = {
  id: 7,
  upcCode: input.upcCode,
  upcDescription: input.upcDescription,
  subCategoryCode: input.subCategoryCode,
  subCategory: { categoryCode: 'BEB' },
  dateAdded: new Date('2026-01-15T14:30:00Z'),
  updatedDate: new Date('2026-01-15T14:30:00Z'),
  addedBy: admin.email,
  modifiedBy: admin.email,
};

function dbError(code: string) {
  return new Prisma.PrismaClientKnownRequestError(code, { code, clientVersion: 'test' });
}

function setup() {
  const prisma = {
    subCategory: { findUnique: vi.fn().mockResolvedValue({ code: 'BEB-AGU', categoryCode: 'BEB' }) },
    product: { create: vi.fn().mockResolvedValue(savedProduct), update: vi.fn(), delete: vi.fn() },
  };
  return { prisma, service: new ProductsService(prisma as unknown as PrismaService) };
}

describe('ProductsService', () => {
  it('crea el producto con la auditoría de la API y responde las fechas sin milisegundos', async () => {
    const { prisma, service } = setup();

    const product = await service.create(input, admin);

    const data = prisma.product.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ addedBy: admin.email, modifiedBy: admin.email, subCategoryCode: 'BEB-AGU' });
    expect(data.dateAdded).toBeInstanceOf(Date);
    expect(product).toMatchObject({ id: 7, categoryCode: 'BEB', dateAdded: '2026-01-15T14:30:00Z' });
  });

  it('responde 409 si el UPC ya existe (PDF §6: UPC único)', async () => {
    const { prisma, service } = setup();
    prisma.product.create.mockRejectedValue(dbError('P2002'));

    await expect(service.create(input, admin)).rejects.toThrow(ConflictException);
  });

  it('responde 400 si la subcategoría pertenece a otra categoría (PDF §6)', async () => {
    const { prisma, service } = setup();
    prisma.subCategory.findUnique.mockResolvedValue({ code: 'LAC-LEC', categoryCode: 'LAC' });

    await expect(service.create({ ...input, subCategoryCode: 'LAC-LEC' }, admin)).rejects.toThrow(BadRequestException);
    expect(prisma.product.create).not.toHaveBeenCalled();
  });

  it('responde 400 si la subcategoría no existe', async () => {
    const { prisma, service } = setup();
    prisma.subCategory.findUnique.mockResolvedValue(null);

    await expect(service.create(input, admin)).rejects.toThrow(BadRequestException);
  });

  it('responde 404 al editar o eliminar un producto que no existe (HU-02 #3)', async () => {
    const { prisma, service } = setup();
    prisma.product.update.mockRejectedValue(dbError('P2025'));
    prisma.product.delete.mockRejectedValue(dbError('P2025'));

    await expect(service.update(999, input, admin)).rejects.toThrow(NotFoundException);
    await expect(service.remove(999)).rejects.toThrow(NotFoundException);
  });
});
