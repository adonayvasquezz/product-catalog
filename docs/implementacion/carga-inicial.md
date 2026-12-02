# Carga inicial del CSV

Cómo funciona `POST /load` y dónde cambiarlo. Por qué está así: decisiones [0014](../decisiones/0014-tabla-de-importacion.md) a [0018](../decisiones/0018-validacion-de-filas-del-csv.md).

## Flujo

```text
POST /load ─► ImportService.loadCsv()
               1. readCsv()      lee data/productos.csv (línea, texto original y campos de cada registro)
               2. planImport()   decide el estado de cada fila (lógica pura, sin BD)
               3. transacción    crea categorías y subcategorías faltantes, crea o actualiza productos,
                                 crea los usuarios iniciales que falten y reemplaza import_rows
               4. resumen        conteos + filas con problemas (rejected, duplicate o con advertencias)
```

## Piezas

| Archivo (`api/src/`) | Qué hace |
|---|---|
| `import/import.controller.ts` | `POST /load`, sin token. |
| `import/import.service.ts` | Lee el archivo, escribe en la BD en una sola transacción y arma el resumen. |
| `import/import-plan.ts` | Reglas **entre filas**: idénticas, UPC repetido, subcategoría de otra categoría. |
| `import/csv-row.ts` | Reglas de **una fila**: columnas, obligatorios, normalización, UPC y fechas. |
| `import/initial-users.ts` | Usuarios que crea la carga (`admin` y `manager`). |
| `products/upc.ts` | Reglas del UPC, compartidas con la futura API de productos. |
| `common/dates.ts` | Lectura estricta y formato de fechas UTC, compartidos con toda la API. |
| `auth/password.ts` | Hash de contraseñas con scrypt. |

## Estados de una fila

| Estado | Cuándo | ¿Entra al catálogo? |
|---|---|---|
| `loaded` | La fila es válida. Si se normalizó algo o hay algo raro, el motivo lleva la advertencia. | Sí |
| `duplicate` | Es idéntica a una fila anterior. | No (ya entró la anterior) |
| `rejected` | Falta un dato obligatorio, el UPC o una fecha no son válidos, el UPC ya lo usa una fila anterior o la subcategoría es de otra categoría. | No |

Todas las filas quedan en `import_rows` con su línea original (`raw_line`), su estado y el motivo:

```sql
select line_number, status, reason from import_rows where status <> 'loaded' or reason is not null;
```

## Repetir la carga

No duplica nada: los productos se identifican por UPC y **se sobrescriben con los datos del CSV**. Las categorías y subcategorías que falten se crean. Los usuarios iniciales solo se crean si no existen, así que una contraseña cambiada se respeta.

Los `id` de los productos pueden tener saltos. Cada recarga hace un *upsert* por fila, y PostgreSQL consume un valor de la secuencia aunque la fila solo se actualice. Es normal y no afecta a nada; en una instalación nueva, la primera carga asigna los ids desde 1.

## Cambios frecuentes

- **Nueva regla para una fila** (p. ej. un largo máximo de descripción): en `checkCsvRow()` de `csv-row.ts`. Devolver `invalid('motivo')` para rechazarla, o agregar el texto a `warnings` para cargarla con advertencia.
- **Nueva regla entre filas:** en `planImport()` de `import-plan.ts`.
- **Otro formato de fecha aceptado:** en `readDate()` de `csv-row.ts`. El formato oficial está en `common/dates.ts` y lo usa toda la API: no se toca para esto.
- **Cambiar la regla del UPC:** en `products/upc.ts`, que aplica tanto a la carga como a la API.
