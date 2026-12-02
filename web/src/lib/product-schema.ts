// Validación del formulario de producto (HU-02 #4, docs/decisiones/0030).
// MISMAS REGLAS que la API en api/src/products/products.schemas.ts: si cambia una allá, cambiarla aquí.
// La API sigue siendo la garantía final; esto solo avisa antes de enviar.
import { z } from "zod";

const required = z.string().trim().min(1, "Es obligatorio");

export const productFormSchema = z.object({
  upcCode: required.regex(/^\d{12}$/, "Debe tener exactamente 12 dígitos"),
  categoryCode: required,
  subCategoryCode: required,
  upcDescription: z
    .string()
    .trim()
    .transform((value) => value || null), // vacía = sin descripción
});

/** Lo que el usuario escribe en el formulario (todo texto). */
export type ProductFormValues = z.input<typeof productFormSchema>;

/** Error de cada campo, para mostrarlo debajo de él. */
export type FieldErrors = Partial<Record<keyof ProductFormValues, string>>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof ProductFormValues;
    errors[field] ??= issue.message;
  }
  return errors;
}
