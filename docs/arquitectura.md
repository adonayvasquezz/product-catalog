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
| `docker-compose.yml` | PostgreSQL (y Adminer opcional). Solo la BD por ahora ([0005](decisiones/0005-docker-solo-bd.md)). |
| `.env` | Variables de entorno de todo el proyecto, en un único archivo ([0004](decisiones/0004-variables-de-entorno.md)). |
| `docs/` | Documentación de los niveles 2 a 4. |
| `ia/` | Registro del uso de IA (exigido por el PDF). |

`api/` y `web/` son proyectos independientes, cada uno con su `package.json` ([0002](decisiones/0002-estructura-del-repositorio.md)): no comparten código.

## API (`api/`)

Por ahora es la plantilla de Nest 12 (ESM, [0007](decisiones/0007-plantillas-api-y-front.md)):

- `src/main.ts` crea la aplicación y escucha en el puerto 3000.
- `src/app.module.ts` es el módulo raíz, que importa los demás.
- `AppController` y `AppService` son el ejemplo de la plantilla; se reemplazarán con los módulos del catálogo.

Cada módulo nuevo se documenta aquí cuando se crea.

## Front (`web/`)

Por ahora es la plantilla de Next 16 con App Router y Tailwind, en el puerto 3001. `src/app/` contiene las rutas.

## Guías para agentes de IA

`api/AGENTS.md` (con las skills de `api/.claude/skills/`) y `web/AGENTS.md` son guías oficiales de Nest y de Next para que la IA use las APIs de estas versiones. Son de terceros; las reglas del proyecto están en el [`AGENTS.md`](../AGENTS.md) de la raíz.
