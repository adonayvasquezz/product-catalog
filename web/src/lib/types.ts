// Forma de los datos de la API. Es la misma que define la API en
// api/src/products/product-response.ts (docs/decisiones/0028): si cambia allá, cambia aquí.

export interface Product {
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

/** Lo que el formulario envía al crear o editar. La auditoría la fija la API (docs/decisiones/0025). */
export interface ProductInput {
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  upcDescription: string | null;
}

export interface Category {
  code: string;
}

export interface SubCategory {
  code: string;
  categoryCode: string;
}
