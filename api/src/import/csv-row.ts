// Valida y normaliza UNA fila del CSV por sí sola. Las reglas entre filas están en import-plan.ts.
// Criterio: se normaliza el formato, nunca se adivina un dato (docs/decisiones/0018).
import { formatIsoUtc, parseIsoUtc, utcDate } from '../common/dates.js';
import { hasValidUpcCheckDigit, isValidUpcFormat } from '../products/upc.js';

/** Columnas del CSV, en orden (PDF §4). */
export const CSV_COLUMNS = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
] as const;

export interface CsvProduct {
  upcCode: string;
  upcDescription: string | null;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string;
  modifiedBy: string;
}

export type RowCheck =
  | { valid: true; product: CsvProduct; warnings: string[] }
  | { valid: false; reason: string };

export function checkCsvRow(fields: string[]): RowCheck {
  if (fields.length !== CSV_COLUMNS.length) {
    return invalid(
      `Tiene ${fields.length} columnas y se esperaban ${CSV_COLUMNS.length} (¿una coma sin comillas en la descripción?)`,
    );
  }

  const [, rawDescription, rawUpc, rawCategory, rawSubCategory, rawDateAdded, rawUpdatedDate, rawAddedBy, rawModifiedBy] =
    fields;
  const warnings: string[] = [];

  const upcCode = rawUpc.trim();
  const categoryCode = rawCategory.trim().toUpperCase();
  const subCategoryCode = rawSubCategory.trim().toUpperCase();
  const addedBy = rawAddedBy.trim();
  const modifiedBy = rawModifiedBy.trim();

  const required = { UpcCode: upcCode, CategoryCode: categoryCode, SubCategoryCode: subCategoryCode, AddedBy: addedBy, ModifiedBy: modifiedBy };
  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([column]) => column);
  if (missing.length > 0) return invalid(`Falta ${missing.join(', ')}`);

  if (upcCode !== rawUpc) warnings.push(`UpcCode normalizado: "${rawUpc}" → ${upcCode}`);
  if (categoryCode !== rawCategory || subCategoryCode !== rawSubCategory) {
    warnings.push(`Códigos normalizados: ${rawCategory}/${rawSubCategory} → ${categoryCode}/${subCategoryCode}`);
  }

  if (!isValidUpcFormat(upcCode)) return invalid(`UpcCode "${upcCode}" no tiene exactamente 12 dígitos`);
  if (!hasValidUpcCheckDigit(upcCode)) warnings.push('Dígito verificador UPC-A inválido');

  const dateAdded = readDate('DateAdded', rawDateAdded, warnings);
  if (!dateAdded) return invalid(`DateAdded "${rawDateAdded.trim()}" no es una fecha válida`);
  const updatedDate = readDate('UpdatedDate', rawUpdatedDate, warnings);
  if (!updatedDate) return invalid(`UpdatedDate "${rawUpdatedDate.trim()}" no es una fecha válida`);
  if (updatedDate < dateAdded) warnings.push('UpdatedDate es anterior a DateAdded');

  return {
    valid: true,
    warnings,
    product: {
      upcCode,
      upcDescription: rawDescription.trim() || null,
      categoryCode,
      subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy,
      modifiedBy,
    },
  };
}

const DAY_MONTH_YEAR = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/;

/**
 * Acepta el formato del PDF. También "dd/mm/aaaa HH:mm[:ss]", interpretado en UTC
 * como dice el PDF; en ese caso la fecha se convierte y queda una advertencia.
 */
function readDate(column: string, raw: string, warnings: string[]): Date | null {
  const value = raw.trim();
  const iso = parseIsoUtc(value);
  if (iso) return iso;

  const match = DAY_MONTH_YEAR.exec(value);
  if (!match) return null;
  const [day, month, year, hour, minute, second = '0'] = match.slice(1);
  const date = utcDate(+year, +month, +day, +hour, +minute, +second);
  if (date) warnings.push(`${column} convertida de "${value}" a ${formatIsoUtc(date)}`);
  return date;
}

function invalid(reason: string): RowCheck {
  return { valid: false, reason };
}
