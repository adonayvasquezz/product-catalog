# 0007 · Plantillas de la API y del Front

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 0

## Contexto

Nest CLI 12 crea por defecto proyectos ESM probados con Vitest; Jest solo viene con la plantilla CommonJS. El extra HU-E1 del PDF pide "Pruebas con Jest". Las dos plantillas ofrecen además guías para agentes de IA y funciones opcionales.

## Decisión

- **API:** plantilla por defecto de Nest 12: TypeScript estricto, **ESM** y pruebas con **Vitest**. Linter: oxlint, el que trae la plantilla.
- **Front:** `create-next-app` con TypeScript, App Router, `src/`, Tailwind, ESLint y alias `@/*`. Sin React Compiler ni Cache Components.
- **Guías oficiales para agentes de IA:** se incluyen `api/AGENTS.md` con las skills de `api/.claude/skills/`, y `web/AGENTS.md`. Cada app tiene un `CLAUDE.md` que importa su guía. De `api/AGENTS.md` se quitó la sección de NestJS Observe, un servicio que no se usa.
- **Limpieza de la plantilla de Nest:** se quitaron `@nestjs/mau` y el script `deploy` (despliegue comercial de Nest, que además traía 5 vulnerabilidades). `@types/node` se fijó en `^22` en las dos apps para que coincida con el Node que se usa ([0003](0003-version-de-node.md)).

## Alternativas

- **CommonJS + Jest** (era la recomendación de la IA): cumplía HU-E1 al pie de la letra, pero no es la plantilla por defecto de Nest 12.
- **Sin guías para agentes, o solo la de Next:** menos archivos de terceros, pero más riesgo de que la IA use APIs desactualizadas de versiones recientes.
- **React Compiler o `@nestjs/observe`:** piezas extra que el PDF no pide.

## Consecuencias

- **HU-E1:** el PDF pide Jest y las pruebas usarán Vitest. La API de Vitest (`describe`, `it`, `expect`) es casi idéntica a la de Jest; aun así, hay que justificarlo en la defensa. Pasar a Jest más adelante implicaría convertir la API a CommonJS.
- **ESM:** los imports relativos de la API terminan en `.js`, y `__dirname` no existe (se usa `import.meta.dirname`).
- **Linters:** cada app usa el de su plantilla: oxlint en la API y ESLint en el Front.
- **npm 10:** el npm que trae Node 22 no puede resolver desde cero las dependencias de Vitest 4. Con `package-lock.json` versionado instala sin problemas; para agregar dependencias a la API ver [implementación](../implementacion/README.md#dependencias-de-la-api-y-npm-10).
