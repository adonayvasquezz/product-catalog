# 0027 · Validación con zod

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 4

## Contexto

HU-02 #4 pide validar en la API (400) e indicar qué campo es obligatorio. Nest 12 soporta de forma nativa los esquemas *Standard Schema* (`StandardSchemaValidationPipe`), además de los DTOs clásicos con `class-validator`.

## Decisión

- Esquemas de **zod**, validados por `StandardSchemaValidationPipe`, registrado de forma global en `main.ts`.
- Los esquemas viven junto a su módulo (p. ej. `products/products.schemas.ts`), y el tipo de TypeScript se deduce del esquema.
- Mensajes en español. Nest los antepone con el campo: `"upcCode: es obligatorio"`.

## Alternativas

- **`class-validator`:** lo clásico de Nest, pero agrega dos dependencias y tiene trampas documentadas (`@IsOptional()` deja pasar `null`).

## Consecuencias

- Una sola dependencia, y esquemas cortos que se leen de un vistazo.
- `z.object()` descarta los campos desconocidos: un campo mal escrito se ignora sin error.
- El Front podrá usar la misma librería (hito 6).
