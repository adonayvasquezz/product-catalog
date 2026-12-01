# 0011 · Modelo de datos del catálogo

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 1

## Contexto

El PDF (§5) define el modelo conceptual: una Categoría tiene muchas SubCategorías y una SubCategoría tiene muchos Productos. El diseño físico queda a criterio del candidato. El `Id` del CSV se repite (filas 2 y 50), así que no sirve como llave.

## Decisión

| Tabla | Llave | Contenido |
|---|---|---|
| `categories` | `code` | Solo el código: el CSV no trae nombres |
| `subcategories` | `code` (único global; ya lleva el prefijo de la categoría, p. ej. `LAC-LEC`) | `category_code` → `categories` |
| `products` | `id` autoincremental (el `:id` de `/products/:id`) | `upc_code` único, `upc_description` opcional, `subcategory_code` → `subcategories`, auditoría |
| `users` | `id` | `email` único, `password_hash`, `role` (`admin` o `manager`) |
| `import_rows` | `line_number` (línea del CSV) | Cada fila del CSV tal cual, con su estado y motivo ([0014](0014-tabla-de-importacion.md)) |

- **La categoría del producto no se guarda:** se obtiene de su subcategoría. Así hay una sola fuente de verdad y es imposible guardar un producto con una subcategoría de otra categoría.
- Las fechas son `timestamptz` sin fracciones de segundo, igual que el formato del PDF (`2026-01-15T14:30:00Z`).
- La auditoría (`added_by`, `modified_by`) es texto libre: los usuarios del CSV (`dhernandez`, etc.) no existen en `users`.
- Nombres en `snake_case` en la BD y en `camelCase` en el código.

## Alternativas

- **Guardar también `category_code` en `products`:** se leería sin unir tablas, pero habría dos fuentes de verdad que pueden contradecirse.
- **Usar el `Id` del CSV como llave:** se repite en el archivo.

## Consecuencias

- Para mostrar la categoría de un producto hay que unir con `subcategories` (una sola unión).
- La regla "la subcategoría debe pertenecer a la categoría" se valida al recibir `categoryCode` y `subCategoryCode` en la API.
