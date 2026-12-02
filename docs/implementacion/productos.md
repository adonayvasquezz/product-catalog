# API de productos

Cómo funciona el CRUD de productos y dónde cambiarlo. El contrato completo (rutas, respuesta y códigos) está en la decisión [0028](../decisiones/0028-contrato-de-la-api-de-productos.md).

## Flujo de una petición

```text
POST /products  { token, upcCode, categoryCode, subCategoryCode, upcDescription? }
  1. AuthGuard        token del body → 401 si falta, no es válido o venció (quita token del body)
  2. RolesGuard       @Roles('admin') → 403 para el manager
  3. Validación zod   productInputSchema → 400 con el campo ("upcCode: es obligatorio")
  4. ProductsService  ¿la subcategoría existe y es de esa categoría? → 400
                      guarda con la auditoría de la API → 409 si el UPC ya existe (índice único)
  5. Respuesta        toProductResponse(): plana, con categoryCode y fechas sin milisegundos
  ✗ Error inesperado  AllExceptionsFilter → 500 con errorId (y detalle si ERROR_DETAILS=true)
```

## Piezas

| Archivo (`api/src/`) | Qué hace |
|---|---|
| `products/products.controller.ts` | Rutas y roles. No tiene lógica. |
| `products/products.schemas.ts` | Qué datos se aceptan: obligatorios, formato del UPC y del id. |
| `products/products.service.ts` | Reglas de negocio: subcategoría de la categoría, auditoría, traducción de errores de la BD a 404/409. |
| `products/product-response.ts` | Forma de la respuesta y qué se lee de la BD para armarla. |
| `products/upc.ts` | Regla del UPC (12 dígitos), compartida con la carga del CSV. |
| `common/all-exceptions.filter.ts` | Respuesta de los errores; detalle de los 500 según `ERROR_DETAILS`. |

## Reglas y dónde viven

| Regla (PDF) | Dónde |
|---|---|
| `upcCode`, `categoryCode`, `subCategoryCode` obligatorios al crear y editar (HU-02 #4) | `products.schemas.ts` |
| UPC de 12 dígitos | `upc.ts`, usado por el esquema (y por la BD con un `CHECK`) |
| UPC único (HU-02 #5) | Índice único de la BD; el servicio traduce el error a 409 |
| La subcategoría pertenece a la categoría (§6) | `checkSubCategory()` en `products.service.ts` |
| 404 si el producto no existe (HU-02 #3) | La BD lo detecta en la misma operación; el servicio lo traduce |
| Auditoría (`dateAdded`, `addedBy`, `updatedDate`, `modifiedBy`) | La fija `products.service.ts` con el usuario del token ([0025](../decisiones/0025-auditoria-la-fija-la-api.md)) |
| Solo admin crea, edita y elimina (HU-04 #4) | `@Roles('admin')` en `products.controller.ts` |

## PATCH

Los tres campos obligatorios se envían siempre. Un opcional que **no** viene no se toca; si viene vacío o `null`, se borra. Hoy el único opcional es `upcDescription`.

## Agregar un dato opcional nuevo al producto

1. `api/prisma/schema.prisma`: agregar la columna (nullable) y crear la migración ([pasos](base-de-datos.md#cambiar-el-esquema)).
2. `products.schemas.ts`: agregar el campo con `.nullable().optional()`.
3. `products.service.ts`: pasarlo en `data` de `create()` (con `?? null`) y de `update()` (tal cual, para que `undefined` no lo toque).
4. `product-response.ts`: agregarlo a `ProductResponse` y a `toProductResponse()`.
5. Si viene del CSV: agregar la columna en `import/csv-row.ts` y en `import_rows`.

## Errores inesperados

Siempre quedan en el log con un `errorId`. La respuesta 500 solo trae un mensaje con ese `errorId`; el detalle técnico se incluye únicamente si se activa `ERROR_DETAILS=true` (útil en desarrollo; el `.env` lo trae en `false`) ([0034](../decisiones/0034-errores-sin-detalle-y-cors-del-front.md)).
