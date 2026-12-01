// Decide qué pasa con cada fila del CSV, mirando el archivo completo (docs/decisiones/0018).
// Es lógica pura: no lee archivos ni toca la BD, así se puede probar sola.
import { ImportStatus } from '../generated/prisma/enums.js';
import { checkCsvRow, CsvProduct } from './csv-row.js';

export interface CsvRecord {
  line: number;
  raw: string;
  fields: string[];
}

export interface PlannedRow {
  record: CsvRecord;
  status: ImportStatus;
  reason: string | null;
}

export interface ImportPlan {
  rows: PlannedRow[];
  products: CsvProduct[];
  /** Subcategoría → categoría, incluidas las que ya estaban en la BD. */
  subCategories: Map<string, string>;
}

/**
 * - Fila idéntica a una anterior → duplicate.
 * - Fila inválida, subcategoría de otra categoría o UPC ya usado por una fila anterior → rejected.
 * - El resto → loaded (con sus advertencias como motivo).
 *
 * La categoría de una subcategoría la define la BD si ya existe; si no, su primera aparición válida.
 */
export function planImport(records: CsvRecord[], knownSubCategories: Map<string, string>): ImportPlan {
  const subCategories = new Map(knownSubCategories);
  const lineByRaw = new Map<string, number>();
  const lineByUpc = new Map<string, number>();
  const rows: PlannedRow[] = [];
  const products: CsvProduct[] = [];

  for (const record of records) {
    const add = (status: ImportStatus, reason: string | null) => rows.push({ record, status, reason });

    const identicalLine = lineByRaw.get(record.raw);
    if (identicalLine) {
      add(ImportStatus.duplicate, `Fila idéntica a la línea ${identicalLine}`);
      continue;
    }
    lineByRaw.set(record.raw, record.line);

    const check = checkCsvRow(record.fields);
    if (!check.valid) {
      add(ImportStatus.rejected, check.reason);
      continue;
    }
    const { product, warnings } = check;

    const owner = subCategories.get(product.subCategoryCode);
    if (owner && owner !== product.categoryCode) {
      add(
        ImportStatus.rejected,
        `La subcategoría ${product.subCategoryCode} pertenece a ${owner}, no a ${product.categoryCode}`,
      );
      continue;
    }
    subCategories.set(product.subCategoryCode, product.categoryCode);

    const upcLine = lineByUpc.get(product.upcCode);
    if (upcLine) {
      add(ImportStatus.rejected, `El UPC ${product.upcCode} ya está en la línea ${upcLine} con otro producto`);
      continue;
    }
    lineByUpc.set(product.upcCode, record.line);

    products.push(product);
    add(ImportStatus.loaded, warnings.length > 0 ? warnings.join('; ') : null);
  }

  return { rows, products, subCategories };
}
