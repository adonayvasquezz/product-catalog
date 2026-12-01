import { Injectable, Logger } from '@nestjs/common';
import { InfoRecord, parse } from 'csv-parse/sync';
import { readFile } from 'node:fs/promises';
import { hashPassword } from '../auth/password.js';
import { config } from '../config.js';
import { ImportStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CsvRecord, planImport, PlannedRow } from './import-plan.js';
import { INITIAL_USERS } from './initial-users.js';

export interface ImportSummary {
  categories: { total: number; created: number };
  subCategories: { total: number; created: number };
  products: { total: number; created: number; updated: number };
  users: { created: number };
  rows: { total: number; loaded: number; duplicate: number; rejected: number };
  /** Filas rechazadas, duplicadas o cargadas con advertencias. */
  issues: { line: number; status: ImportStatus; reason: string }[];
}

/** Con las opciones info y raw, csv-parse devuelve estos objetos, aunque sus tipos declaren string[][]. */
interface ParsedCsvRecord {
  record: string[];
  raw: string;
  info: InfoRecord;
}

/**
 * Carga inicial del CSV (HU-01). Se puede repetir sin duplicar: el CSV sobrescribe los
 * productos y los usuarios iniciales solo se crean si faltan (docs/decisiones/0017).
 */
@Injectable()
export class ImportService {
  private readonly logger = new Logger(ImportService.name);

  constructor(private readonly prisma: PrismaService) {}

  async loadCsv(): Promise<ImportSummary> {
    const records = await this.readCsv();
    const known = await this.prisma.subCategory.findMany();
    const plan = planImport(records, new Map(known.map((sub) => [sub.code, sub.categoryCode])));
    const users = await Promise.all(
      INITIAL_USERS.map(async ({ email, role, password }) => ({ email, role, passwordHash: await hashPassword(password) })),
    );

    // Una sola transacción: si algo falla, no queda una carga a medias.
    const created = await this.prisma.$transaction(
      async (tx) => {
        const categories = await tx.category.createMany({
          data: [...new Set(plan.subCategories.values())].map((code) => ({ code })),
          skipDuplicates: true,
        });
        const subCategories = await tx.subCategory.createMany({
          data: [...plan.subCategories].map(([code, categoryCode]) => ({ code, categoryCode })),
          skipDuplicates: true,
        });

        const upcCodes = plan.products.map((product) => product.upcCode);
        const existingProducts = await tx.product.count({ where: { upcCode: { in: upcCodes } } });
        // La categoría no se guarda en el producto: se obtiene de su subcategoría.
        for (const { categoryCode: _category, ...product } of plan.products) {
          await tx.product.upsert({ where: { upcCode: product.upcCode }, create: product, update: product });
        }

        const createdUsers = await tx.user.createMany({ data: users, skipDuplicates: true });

        await tx.importRow.deleteMany();
        await tx.importRow.createMany({ data: plan.rows.map(toImportRow) });

        return {
          categories: categories.count,
          subCategories: subCategories.count,
          products: plan.products.length - existingProducts,
          users: createdUsers.count,
        };
      },
      { timeout: 30_000 },
    );

    const summary: ImportSummary = {
      categories: { total: await this.prisma.category.count(), created: created.categories },
      subCategories: { total: await this.prisma.subCategory.count(), created: created.subCategories },
      products: {
        total: await this.prisma.product.count(),
        created: created.products,
        updated: plan.products.length - created.products,
      },
      users: { created: created.users },
      rows: {
        total: plan.rows.length,
        loaded: countRows(plan.rows, ImportStatus.loaded),
        duplicate: countRows(plan.rows, ImportStatus.duplicate),
        rejected: countRows(plan.rows, ImportStatus.rejected),
      },
      issues: plan.rows
        .filter((row) => row.reason)
        .map((row) => ({ line: row.record.line, status: row.status, reason: row.reason! })),
    };

    const { rows, products } = summary;
    this.logger.log(
      `CSV: ${rows.total} filas → ${rows.loaded} cargadas, ${rows.duplicate} duplicadas, ${rows.rejected} rechazadas. ` +
        `Productos: ${products.created} nuevos, ${products.updated} actualizados.`,
    );
    return summary;
  }

  /** Lee el CSV conservando el número de línea y la línea original de cada registro. */
  private async readCsv(): Promise<CsvRecord[]> {
    const content = await readFile(config.csvPath, 'utf8');
    const parsed = parse(content, {
      bom: true,
      from_line: 2, // salta el encabezado
      info: true,
      raw: true,
      relax_column_count: true, // una fila con columnas de más se rechaza con su motivo, no detiene la carga
      skip_empty_lines: true,
    }) as unknown as ParsedCsvRecord[];
    return parsed.map(({ record, raw, info }) => ({
      line: info.lines,
      raw: raw.replace(/\r?\n$/, ''),
      fields: record,
    }));
  }
}

function toImportRow({ record, status, reason }: PlannedRow) {
  const [sourceId, upcDescription, upcCode, categoryCode, subCategoryCode, dateAdded, updatedDate, addedBy, modifiedBy] =
    record.fields;
  return {
    lineNumber: record.line,
    rawLine: record.raw,
    sourceId,
    upcDescription,
    upcCode,
    categoryCode,
    subCategoryCode,
    dateAdded,
    updatedDate,
    addedBy,
    modifiedBy,
    status,
    reason,
  };
}

function countRows(rows: PlannedRow[], status: ImportStatus): number {
  return rows.filter((row) => row.status === status).length;
}
