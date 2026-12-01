# 0010 · Carga del `.env` en la API

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 1

## Contexto

El `.env` es único y vive en la raíz ([0004](0004-variables-de-entorno.md)). La API y la CLI de Prisma lo necesitan, y Prisma 7 ya no lo carga por sí solo.

## Decisión

- Se usa `process.loadEnvFile`, nativo de Node 22, sin dependencias.
- `api/src/config.ts` carga el `.env` y lee las variables **una sola vez**; el resto de la API importa `config` en lugar de leer `process.env`.
- `api/prisma.config.ts` carga el mismo `.env` para la CLI de Prisma.

## Alternativas

- **`@nestjs/config`:** la forma estándar de Nest, con validación, pero agrega una dependencia y `prisma.config.ts` igual necesitaría cargar el `.env` por su cuenta.

## Consecuencias

- Hay dos puntos que cargan el archivo: `src/config.ts` (la API) y `prisma.config.ts` (la CLI). Las variables solo se leen en `config.ts`.
- La validación es manual: si falta una variable obligatoria, `config.ts` falla al arrancar con un mensaje claro.
- Si el `.env` no existe (p. ej. en un servidor con variables reales), se usan las del entorno.
