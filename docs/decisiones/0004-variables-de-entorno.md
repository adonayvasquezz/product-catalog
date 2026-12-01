# 0004 · Variables de entorno

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 0

## Contexto

El PDF (§10) pide incluir "tu archivo `.env`" en el repositorio para que el evaluador levante el proyecto sin configurar nada. `docker-compose.yml` ya lee el `.env` de la raíz.

## Decisión

- Un **único `.env` en la raíz**, versionado. Lo leen `docker-compose.yml`, la API y el Front.
- Se elimina `.env.example`: con el `.env` versionado sería una copia duplicada.
- Cada app carga ese archivo cuando necesita su primera variable (la API en el hito 1, el Front en el hito 5), no antes.

## Alternativas

- **Un `.env` por aplicación** (`api/.env`, `web/.env`): cada app lo lee de forma nativa, pero los valores compartidos se repetirían en varios archivos y podrían desincronizarse.

## Consecuencias

- Una sola fuente de verdad para la configuración.
- Las apps dependen de ejecutarse dentro del repositorio (leen `../.env`).
- Next.js solo lee el `.env` de su propia carpeta: necesitará una línea en `next.config.ts` para cargar el de la raíz.
- Los valores son locales y de prueba; versionarlos no expone secretos reales (R15 del plan).
