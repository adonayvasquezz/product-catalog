# Arquitectura

Nivel 2 de la documentación: estructura, módulos y responsabilidades. Cómo levantar el proyecto: [README](../README.md). Por qué está así: [decisiones](decisiones/README.md).

## Vista general

```text
Navegador ──► Front (Next.js, :3001) ──HTTP/JSON──► API (NestJS, :3000) ──SQL──► PostgreSQL (Docker, :5432)
                                                          ▲
                                          data/productos.csv (carga inicial)
```

## Estructura del repositorio

| Ruta | Responsabilidad |
|---|---|
| `api/` | API REST en NestJS. El código vive en `api/src/`. |
| `web/` | Front en Next.js (App Router). El código vive en `web/src/`. |
| `data/` | CSV de origen para la carga inicial. |
| `docker-compose.yml` | PostgreSQL; además, con perfiles opcionales, la API (`app`) y Adminer (`tools`) ([0036](decisiones/0036-health-y-api-en-docker.md)). |
| `.env` | Variables de entorno de todo el proyecto, en un único archivo ([0004](decisiones/0004-variables-de-entorno.md)). |
| `docs/` | Documentación de los niveles 2 a 4. |
| `ia/` | Registro del uso de IA (exigido por el PDF). |

`api/` y `web/` son proyectos independientes, cada uno con su `package.json` ([0002](decisiones/0002-estructura-del-repositorio.md)): no comparten código.

## API (`api/`)

NestJS 12 en ESM ([0007](decisiones/0007-plantillas-api-y-front.md)). Cada módulo nuevo se documenta aquí cuando se crea.

| Ruta | Responsabilidad |
|---|---|
| `src/main.ts` | Crea la aplicación: CORS, validación global con zod y filtro global de errores. Escucha en `config.port`. |
| `src/app.module.ts` | Módulo raíz: importa los demás. |
| `src/config.ts` | Único lugar que lee variables de entorno ([0010](decisiones/0010-carga-del-env-en-la-api.md)). |
| `src/prisma/` | `PrismaModule` y `PrismaService`: la única conexión a la BD. Lo importa cada módulo que usa datos. |
| `src/import/` | `ImportModule`: carga inicial del CSV con `POST /load` ([detalle](implementacion/carga-inicial.md)). |
| `src/auth/` | `AuthModule`: `POST /auth/login`, los usuarios iniciales y los guards globales de token (401) y rol (403) que protegen toda la API ([detalle](implementacion/autenticacion.md)). |
| `src/categories/` | `CategoriesModule`: consulta de categorías y subcategorías para los formularios. |
| `src/products/` | `ProductsModule`: CRUD de productos con sus reglas de negocio, y la regla del UPC (`upc.ts`) que también usa la carga ([detalle](implementacion/productos.md)). |
| `src/common/` | Piezas sin dueño propio: fechas UTC en el formato del PDF (`dates.ts`) y el filtro global de errores (`all-exceptions.filter.ts`). |
| `src/cli/` | Comandos de consola para soporte, como el reseteo de contraseñas. |
| `src/health/` | `GET /health`: estado de la API y de la BD (HU-E2). |
| `Dockerfile` | Imagen de la API, que se usa con `docker compose --profile app` ([0036](decisiones/0036-health-y-api-en-docker.md)). |
| `prisma/` | Esquema y migraciones de la base de datos ([detalle](implementacion/base-de-datos.md)). |
| `src/generated/` | Cliente de Prisma generado; no se versiona. |

**Seguridad por defecto:** toda ruta exige token salvo las marcadas con `@Public()` (solo el login). Los endpoints de escritura, `POST /load` incluido, llevan además `@Roles('admin')`. El secreto JWT solo lo conoce la API ([0032](decisiones/0032-secreto-jwt-solo-en-la-api.md)).

## Base de datos

`categories` 1──N `subcategories` 1──N `products`, además de `users` e `import_rows`. La categoría de un producto se obtiene de su subcategoría ([0011](decisiones/0011-modelo-de-datos.md)). El esquema vive en `api/prisma/schema.prisma` y se crea con migraciones (`npm run db:migrate`).

## Front (`web/`)

Next 16 (App Router) con Tailwind, en el puerto 3001. Todas las pantallas corren en el navegador, porque la sesión vive en `localStorage` ([0029](decisiones/0029-arquitectura-del-front.md)).

| Ruta | Responsabilidad |
|---|---|
| `src/app/` | Pantallas: `/login`, y `/products`, `/products/new`, `/products/[id]` y `/products/[id]/edit`, todas protegidas por `products/layout.tsx`. Son delgadas: usan `lib/` y `components/`. |
| `src/lib/` | `config.ts` (variables), `session.ts` (sesión), `api.ts` (único cliente HTTP), `types.ts`, `product-schema.ts` (validación) y `format.ts` (fechas). |
| `src/components/` | Piezas reutilizables: `ui.tsx` (botones, campos, mensajes), `ProductForm`, `DeleteProductButton` y `AdminOnly`. |

Detalle: [implementacion/frontend.md](implementacion/frontend.md).

## Guías para agentes de IA

`api/AGENTS.md` (con las skills de `api/.claude/skills/`) y `web/AGENTS.md` son guías oficiales de Nest y de Next para que la IA use las APIs de estas versiones. Son de terceros; las reglas del proyecto están en el [`AGENTS.md`](../AGENTS.md) de la raíz.
