import { formatIsoUtc } from '../common/dates.js';
import { Prisma } from '../generated/prisma/client.js';

/** Lo que se lee de la BD para responder: el producto y la categoría de su subcategoría. */
export const productWithCategory = {
  include: { subCategory: { select: { categoryCode: true } } },
} satisfies Prisma.ProductDefaultArgs;

type ProductWithCategory = Prisma.ProductGetPayload<typeof productWithCategory>;

/** Respuesta de la API: plana, con los nombres del PDF y fechas sin milisegundos (docs/decisiones/0028). */
export interface ProductResponse {
  id: number;
  upcCode: string;
  upcDescription: string | null;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export function toProductResponse(product: ProductWithCategory): ProductResponse {
  return {
    id: product.id,
    upcCode: product.upcCode,
    upcDescription: product.upcDescription,
    // La categoría no se guarda en el producto: sale de su subcategoría (docs/decisiones/0011).
    categoryCode: product.subCategory.categoryCode,
    subCategoryCode: product.subCategoryCode,
    dateAdded: formatIsoUtc(product.dateAdded),
    updatedDate: formatIsoUtc(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
  };
}
