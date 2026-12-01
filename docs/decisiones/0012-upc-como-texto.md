# 0012 · UPC como texto de 12 dígitos

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 1 · **Riesgo del plan:** R11

## Contexto

Las notas de HU-01 piden guardar el UPC "como campo numérico para que ocupe menos espacio y las búsquedas sean más rápidas". Pero un número pierde los ceros a la izquierda: `010433218194` (fila 102 del CSV) pasaría a ser `10433218194`, que es justo lo que trae la fila 103 para otro producto.

## Decisión

`upc_code` es `char(12)` con una restricción `CHECK (upc_code ~ '^[0-9]{12}$')` y un índice único. La restricción se agrega a mano en el SQL de la migración inicial, porque Prisma no la expresa en el esquema.

## Alternativas

- **`bigint`, como pide el PDF:** ocupa 8 bytes en lugar de 13, pero obliga a validar estrictamente al recibir y a rellenar con ceros al responder, y el driver lo devuelve como texto.

## Consecuencias

- Lo que entra es lo que sale, y la base de datos rechaza cualquier código que no tenga exactamente 12 dígitos.
- El índice único hace que la búsqueda por UPC sea igual de rápida en la práctica; la diferencia de espacio es irrelevante para este volumen.
- Es una desviación consciente del PDF que hay que defender.
