# 0014 · Tabla de importación del CSV

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 1 · **Riesgo del plan:** R12

## Contexto

HU-01 #3 pide cargar "todas las filas del archivo tal como vienen" para no perder ningún registro. Pero unas 18 filas del CSV incumplen las reglas de negocio de §6: UPC repetidos o inválidos, campos obligatorios vacíos y una subcategoría que no pertenece a su categoría ([hallazgos del CSV](../../ia/planes/plan-por-hitos.md#hallazgos-del-csv)).

## Decisión

- La tabla `import_rows` guarda **cada línea del CSV tal cual**: la línea original completa y sus columnas como texto, con un estado (`loaded`, `duplicate` o `rejected`) y el motivo.
- Al catálogo (`products`) pasan solo las filas válidas.
- `line_number` es la llave: al repetir la carga, cada línea se actualiza en lugar de duplicarse.

## Alternativas

- **Solo un reporte en consola:** más simple, pero las filas rechazadas no quedarían en la base de datos.
- **Cargar todo sin restricciones:** cumpliría HU-01 #3 al pie de la letra, pero rompería el UPC único y las relaciones.

## Consecuencias

- Se cumplen a la vez "no perder ningún registro" y las reglas de negocio.
- Soporte puede consultar por qué una fila no entró al catálogo.
- La carga tiene algo más de código: registrar el estado de cada línea.
