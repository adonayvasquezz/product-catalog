# 0002 · Estructura del repositorio

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 0

## Contexto

El proyecto tiene dos aplicaciones (API NestJS y Front Next.js) en el mismo repositorio. El evaluador debe poder levantarlas sin configuraciones especiales (PDF §10), y el PDF permite npm o pnpm (§2).

## Decisión

- `api/` y `web/` son **carpetas independientes**, cada una con su `package.json`. No hay *workspaces*.
- Gestor de paquetes: **npm**.
- El código de ambas apps vive en **`src/`** (`api/src`, `web/src/app`).
- El **código se escribe en inglés** (archivos, clases, variables); la documentación y los commits, en español.

## Alternativas

- **Workspaces:** permitirían un paquete compartido entre API y Front, a cambio de más configuración y más puntos de fallo al levantar.
- **pnpm:** más rápido y estricto, pero obliga al evaluador a tenerlo instalado.
- **Estructura por defecto de cada herramienta** (`web/app`): las dos apps tendrían formas distintas y en `web/` el código se mezclaría con la configuración.
- **Código en español:** se mezclaría con los campos en inglés que exige el contrato de la API (`upcDescription`, `/products`).

## Consecuencias

- Cada app se instala y se ejecuta desde su carpeta (`cd api && npm install`).
- No se puede importar código entre `api/` y `web/`. Si en el hito 6 se quisieran compartir reglas de validación, habría que repetirlas o revisar esta decisión.
