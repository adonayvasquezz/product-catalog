# 0030 · Formulario con estado propio y validación con zod

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 5 (se implementa en el 6)

## Contexto

HU-02 #4 pide validar los campos obligatorios en el Front **y** en la API. Las dos apps son independientes y no comparten código ([0002](0002-estructura-del-repositorio.md)).

## Decisión

- El formulario de producto maneja sus campos con `useState`, sin librería de formularios.
- Lo valida un esquema de **zod** con las mismas reglas y mensajes que la API ([0027](0027-validacion-con-zod.md)): `upcCode`, `categoryCode` y `subCategoryCode` obligatorios, y el UPC de 12 dígitos.

## Alternativas

- **react-hook-form:** menos código para los inputs, pero otra dependencia para un solo formulario.
- **Validación a mano:** sin dependencias, pero con reglas reescritas que se desalinean más fácil de la API.

## Consecuencias

- Las reglas del formulario están escritas **dos veces**: `api/src/products/products.schemas.ts` y su equivalente en `web/`. Cada archivo lo indica en un comentario: al cambiar una regla, hay que cambiar ambos.
- La API sigue siendo la garantía final: el Front solo avisa antes.
