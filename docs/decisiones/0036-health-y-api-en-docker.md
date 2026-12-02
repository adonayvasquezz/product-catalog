# 0036 · `/health` propio y la API en docker-compose con perfil opcional

- **Estado:** Aceptada (completa [0005](0005-docker-solo-bd.md))
- **Fecha:** 2026-12-01 · **Hito:** 8 (HU-E2)

## Contexto

HU-E2 pide un endpoint `/health` que informe el estado de la API y de la base de datos, "usado como healthcheck en docker-compose". Hasta ahora, docker-compose solo levantaba la BD ([0005](0005-docker-solo-bd.md)).

## Decisión

- **`GET /health` propio y público:** hace un `SELECT 1`. Responde 200 `{ status, api, database, timestamp }`, o 503 si la BD no responde.
- **La API como servicio `api` en docker-compose, bajo el perfil `app`:** `docker compose --profile app up -d --build` levanta la BD y la API. Al arrancar, el contenedor aplica las migraciones pendientes, y el healthcheck consulta `/health`.
- `docker compose up -d` sigue levantando solo la BD, así que el flujo con npm del README no cambia.

## Alternativas

- **`@nestjs/terminus`:** formato estándar, pero una dependencia más para un solo `SELECT 1`, y Prisma no tiene un indicador oficial.
- **API siempre en docker-compose:** un solo comando, pero choca con la API de desarrollo por el puerto 3000.

## Consecuencias

- La API con Docker y la API con npm no pueden correr a la vez (las dos usan el puerto 3000).
- Dentro del contenedor, `DATABASE_URL` apunta al servicio `db`; el resto de las variables sale del mismo `.env`.
- El Front sigue corriendo con npm.
