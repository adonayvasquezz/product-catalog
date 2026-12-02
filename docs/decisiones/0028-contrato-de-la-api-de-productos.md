# 0028 · Contrato de la API de productos

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 4

## Contexto

El PDF (§9) lista los endpoints de productos y deja abierto `PUT / PATCH` para editar. HU-02 #4 exige `upcCode`, `categoryCode` y `subCategoryCode` al crear **y al editar**.

## Decisión

Todos requieren token. Crear, editar y eliminar llevan `@Roles('admin')`: el manager recibe 403.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/products` | 200, todos los productos ordenados por `id`, sin paginar (la tabla los muestra todos) |
| GET | `/products/:id` | 200, el producto |
| POST | `/products` | 201, el producto creado |
| PATCH | `/products/:id` | 200, el producto editado |
| DELETE | `/products/:id` | 204, sin contenido ([0023](0023-eliminar-con-delete.md)) |

**PATCH:** los tres campos obligatorios se exigen siempre. Los opcionales solo cambian si vienen en la petición; hoy es la descripción: si no se envía, se conserva; si se envía vacía o `null`, se borra. Así, si mañana el CSV trae más datos opcionales, editar uno no obliga a reenviar todos.

**Respuesta**, plana y con los nombres del PDF:

```json
{ "id": 1, "upcCode": "795106933306", "upcDescription": "…", "categoryCode": "BEB",
  "subCategoryCode": "BEB-ENE", "dateAdded": "2025-11-26T17:03:38Z", "updatedDate": "2025-11-30T17:03:38Z",
  "addedBy": "dhernandez", "modifiedBy": "kmartinez" }
```

**Errores**, con mensajes en español que indican el campo:

| Código | Cuándo |
|---|---|
| 400 | Falta `upcCode`, `categoryCode` o `subCategoryCode`; UPC sin 12 dígitos; `id` no numérico; subcategoría inexistente o de otra categoría |
| 404 | El producto no existe |
| 409 | El `upcCode` ya existe. Lo detecta el índice único de la BD, no una consulta previa, así que dos peticiones simultáneas no pueden duplicarlo |

## Alternativas

- **PUT** (era la propuesta de la IA): reemplazo completo. Hoy funcionaría igual, pero obligaría a reenviar todos los campos si se agregan opcionales.
- **Respuesta anidada** (`subCategory.category.code`): más fiel al modelo, pero más incómoda para el Front y distinta de los nombres del PDF.

## Consecuencias

- `categoryCode` sale de la subcategoría del producto ([0011](0011-modelo-de-datos.md)).
- Fechas en formato `YYYY-MM-DDTHH:mm:ssZ`, sin milisegundos, desde un único formateador (`common/dates.ts`).
