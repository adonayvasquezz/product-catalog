// Validación de lo que llega a la API de productos (docs/decisiones/0027-validacion-con-zod.md).
// Nest antepone el campo a cada mensaje: "upcCode: es obligatorio".
import { z } from 'zod';
import { isValidUpcFormat } from './upc.js';

/** Texto obligatorio: si falta, es null o queda vacío tras quitar espacios → "es obligatorio". */
function requiredText() {
  return z
    .string({ error: (issue) => (issue.input == null ? 'es obligatorio' : 'debe ser texto') })
    .trim()
    .min(1, 'es obligatorio');
}

/**
 * Datos de un producto al crearlo (POST) o editarlo (PATCH).
 * - HU-02 #4: upcCode, categoryCode y subCategoryCode son obligatorios en ambos casos.
 * - Los opcionales que no vienen no se tocan al editar (docs/decisiones/0028).
 * - La auditoría no se recibe: la fija la API (docs/decisiones/0025). Los campos desconocidos se descartan.
 */
export const productInputSchema = z.object({
  upcCode: requiredText().refine(isValidUpcFormat, 'debe tener exactamente 12 dígitos'),
  categoryCode: requiredText(),
  subCategoryCode: requiredText(),
  upcDescription: z
    .string({ error: 'debe ser texto' })
    .trim()
    .transform((value) => value || null) // vacía = sin descripción
    .nullable()
    .optional(),
});

export type ProductInput = z.infer<typeof productInputSchema>;

/** El :id de las rutas. */
export const productIdSchema = z.coerce
  .number({ error: 'El id debe ser un número' })
  .int('El id debe ser un número entero')
  .positive('El id debe ser un número positivo');
