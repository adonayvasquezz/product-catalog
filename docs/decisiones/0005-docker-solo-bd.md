# 0005 · Docker solo para la base de datos (por ahora)

- **Estado:** Aceptada; desde [0036](0036-health-y-api-en-docker.md) la API también puede correr en Docker con el perfil `app`
- **Fecha:** 2026-12-01 · **Hito:** 0

## Contexto

El PDF entrega un `docker-compose.yml` con PostgreSQL (§2) y el extra HU-E2 pide usar `/health` como *healthcheck* en docker-compose.

## Decisión

Durante el desarrollo, `docker-compose.yml` solo levanta la **base de datos** (y Adminer opcional). La API y el Front corren con npm. La API entra a docker-compose en el hito 8, junto con `/health`.

## Alternativas

- **BD, API y Front en docker-compose desde el inicio:** un solo comando levanta todo, pero la recarga en caliente con volúmenes en Windows es lenta y frágil, y las variables `NEXT_PUBLIC_*` exigen argumentos de build.

## Consecuencias

- Desarrollo rápido con recarga en caliente.
- Hasta el hito 8, levantar el proyecto requiere tres procesos: la BD con Docker, y la API y el Front con npm.
