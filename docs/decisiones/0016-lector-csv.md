# 0016 · Lector CSV: csv-parse

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 2

## Contexto

El CSV tiene descripciones con comas entre comillas (línea 67), comillas escapadas (línea 72) y una fila con una columna de más (línea 116). La tabla de importación necesita además el número de línea y la línea original de cada registro ([0014](0014-tabla-de-importacion.md)).

## Decisión

Usar **`csv-parse`** (sin dependencias propias), con su API síncrona: el archivo tiene 120 filas.

## Alternativas

- **Parser propio:** sin dependencias, pero reimplementar comillas y escapes es fácil de equivocar y habría más código que mantener.

## Consecuencias

- Una dependencia más en la API, justificada por las filas con comillas.
- Se lee en modo tolerante (`relax_column_count`): una fila con columnas de más no detiene la carga; se rechaza con su motivo.
