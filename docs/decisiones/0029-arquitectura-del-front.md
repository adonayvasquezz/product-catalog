# 0029 · Arquitectura del Front

- **Estado:** Aceptada; desde [0032](0032-secreto-jwt-solo-en-la-api.md) el Front ya no envía ni conoce el secreto JWT
- **Fecha:** 2026-12-01 · **Hito:** 5

## Contexto

El token debe guardarse en `localStorage` (PDF §7, HU-03 #4), que solo existe en el navegador. Cada petición lleva `X-Jwt-Secret`, y el token va en el header en los GET y en el body en las escrituras ([0022](0022-token-segun-el-metodo.md)).

## Decisión

- **Todo del lado del cliente** (`'use client'`): las pantallas dependen de la sesión, que vive en `localStorage`.
- **Páginas separadas:** `/login`, `/products`, `/products/new`, `/products/[id]` y `/products/[id]/edit`. `/` redirige según haya sesión o no.
- **Un único cliente HTTP** (`lib/api.ts`) con `fetch`: agrega `X-Jwt-Secret` y pone el token donde corresponde. Ninguna pantalla llama a `fetch` directamente. Tras crear, editar o eliminar, el listado se vuelve a pedir.
- **Un único módulo de sesión** (`lib/session.ts`): guarda el token en `localStorage` y lee el correo y el rol del propio token. Sin sesión, se redirige a `/login`; un 401 de la API la cierra.
- **Una única lectura de configuración** (`lib/config.ts`): `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_JWT_SECRET`, desde el `.env` de la raíz, que carga `next.config.ts` ([0004](0004-variables-de-entorno.md)).

## Alternativas

- **TanStack Query:** caché y actualización automática del listado, pero agrega una dependencia y conceptos extra para un CRUD pequeño.

## Consecuencias

- Sin dependencias para las peticiones; los estados de carga y error se manejan en cada pantalla.
- El rol que oculta botones sale del token sin verificar la firma: es solo para la interfaz. La API vuelve a validar todo (403).
- `NEXT_PUBLIC_JWT_SECRET` queda visible en el código del navegador: es el riesgo aceptado R2 ([0020](0020-secreto-jwt-desde-el-front.md)).
