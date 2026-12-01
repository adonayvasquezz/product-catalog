# 02 · Hito 0: fundaciones del repositorio

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0002 a 0007](../../docs/decisiones/README.md), proyectos `api/` y `web/`, README y documentación de arquitectura

## Prompt

> Sigamos

La IA tomó el hito 0 del [plan](../planes/plan-por-hitos.md) y, siguiendo [`AGENTS.md`](../../AGENTS.md), consultó sus decisiones antes de crear nada.

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| Organización de `api/` y `web/` | Carpetas independientes | Carpetas independientes |
| Gestor de paquetes | npm | npm |
| Versión de Node (el PDF pide 20/22; había 24 instalado) | Seguir con 24 y declarar `engines >=22` | **Instalar Node 22** |
| Variables de entorno | Un solo `.env` en la raíz | Un solo `.env` en la raíz |
| Servicios en docker-compose | Solo la BD por ahora | Solo la BD por ahora |
| Idioma del código | Inglés | Inglés |
| Estilos del Front | Tailwind CSS | Tailwind CSS |
| Carpeta del código | `src/` en ambas apps | `src/` en ambas apps |
| Plantilla de la API (Nest 12: ESM + Vitest por defecto; HU-E1 pide Jest) | CommonJS + Jest | **ESM + Vitest** |
| Guías oficiales de Nest y Next para agentes de IA | Incluir ambas | Incluir ambas |
| Funciones opcionales de las plantillas | Ninguna, solo ESLint | Ninguna, solo ESLint |

## Incidencias y cómo se resolvieron

- **npm 10 no instalaba la API.** El npm 10.9.9 de Node 22 falla con `Cannot read properties of null (reading 'edgesOut')` al resolver las dependencias opcionales de Vitest 4. La IA generó el `package-lock.json` con npm 11 (`npx npm@11 install`) y comprobó que, con ese lockfile, npm 10 instala bien con `npm install` y con `npm ci`, que es lo que hará el evaluador.
- **Limpieza de las plantillas.** La IA quitó `@nestjs/mau` y el script `deploy` (que traían 5 vulnerabilidades), y la sección de NestJS Observe de `api/AGENTS.md`. Además, fijó `@types/node` en `^22` y agregó `api/.gitignore`, que la plantilla no creó.
- **Verificación.** BD *healthy*, API respondiendo en :3000, Front en :3001; las pruebas, el linter y el build de la API pasan, y el linter del Front también.
