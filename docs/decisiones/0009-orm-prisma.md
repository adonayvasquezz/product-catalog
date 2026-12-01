# 0009 · ORM: Prisma 7

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 1

## Contexto

El PDF (§3) deja el ORM a libre elección. HU-01 pide crear el modelo "de forma reproducible (migraciones o mecanismo equivalente del ORM)".

## Decisión

- **Prisma 7** (7.10.1, la última estable; la 8 está en *release candidate*), con el adaptador `@prisma/adapter-pg`.
- Un único `PrismaService` en `api/src/prisma/`, compartido por toda la API.
- El cliente generado (`api/src/generated/`) **no se versiona**: se genera con `prisma generate` en el `postinstall` de npm.
- Las migraciones se aplican con un **comando explícito**: `npm run db:migrate` (`prisma migrate deploy`). Arrancar la API no modifica la base de datos.

## Alternativas

- **Drizzle** (era la recomendación de la IA): integración oficial en Nest 12 y migraciones SQL legibles, pero es pre-1.0 y menos conocido.
- **TypeORM:** el más clásico en Nest, pero su CLI de migraciones necesita ts-node en un proyecto ESM.
- **Versionar el cliente generado:** miles de líneas generadas que se desincronizan si alguien olvida regenerar.
- **Migrar al arrancar la API:** un paso menos, pero arrancar tendría efectos sobre la BD.

## Consecuencias

- El esquema vive en un solo archivo legible: `api/prisma/schema.prisma`.
- Prisma no expresa restricciones `CHECK` en el esquema. Las que se necesiten se agregan a mano en el SQL de la migración (ver [0012](0012-upc-como-texto.md)).
- Prisma no aparece entre las integraciones oficiales de Nest 12; la integración es un servicio propio de pocas líneas.
