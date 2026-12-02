# 0015 · Carga inicial por endpoint `POST /load`

- **Estado:** Reemplazada por [0035](0035-carga-solo-admin-y-usuarios-al-arrancar.md)
- **Fecha:** 2026-12-01 · **Hito:** 2 · **Riesgo del plan:** R13

## Contexto

El mecanismo de carga queda a criterio del candidato (HU-01, notas): script, comando o endpoint. Si es un endpoint, "debe poder ejecutarse sin token para facilitar la instalación" (PDF §9: `POST /load`).

## Decisión

`POST /load`, **sin token**, ejecuta la carga del CSV y responde con el resumen en JSON. Cuando exista la autenticación (hito 3), este endpoint quedará marcado como público.

## Alternativas

- **Comando `npm run db:load`** (era la recomendación de la IA): nadie podría relanzar la carga por HTTP.
- **Comando y endpoint:** dos entradas que mantener, con el mismo riesgo del endpoint.

## Consecuencias

- La API debe estar corriendo para hacer la carga.
- Cualquiera que alcance la API puede relanzarla. No duplica datos, pero sí vuelve a escribir los productos con los datos del CSV ([0017](0017-recarga-el-csv-sobrescribe.md)). Riesgo aceptado.
