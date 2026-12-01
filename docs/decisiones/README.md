# Decisiones técnicas

Nivel 4 de la documentación: por qué se eligió cada solución. Hay un archivo por decisión tomada; las decisiones pendientes viven en el [plan por hitos](../../ia/planes/plan-por-hitos.md).

| # | Decisión | Estado | Hito |
|---|---|---|---|
| [0001](0001-estructura-documentacion.md) | Estructura de la documentación | Aceptada | Plan |
| [0002](0002-estructura-del-repositorio.md) | Estructura del repositorio: `api/` y `web/` independientes, npm, `src/`, código en inglés | Aceptada | 0 |
| [0003](0003-version-de-node.md) | Node 22 LTS | Aceptada | 0 |
| [0004](0004-variables-de-entorno.md) | Un único `.env` en la raíz, versionado | Aceptada | 0 |
| [0005](0005-docker-solo-bd.md) | Docker solo para la BD durante el desarrollo | Aceptada | 0 |
| [0006](0006-estilos-tailwind.md) | Estilos del Front con Tailwind CSS | Aceptada | 0 |
| [0007](0007-plantillas-api-y-front.md) | Plantillas: API en ESM con Vitest, Front con App Router; guías oficiales para agentes de IA | Aceptada | 0 |
| [0008](0008-requisitos-fuera-del-repositorio.md) | El PDF de requisitos fuera del repositorio | Aceptada | 0 |

## Plantilla

```markdown
# NNNN · Título

- **Estado:** Aceptada | Reemplazada por NNNN
- **Fecha:** AAAA-MM-DD · **Hito:** N

## Contexto
Qué problema o requisito obliga a decidir (enlazar al PDF si aplica).

## Decisión
Qué se eligió, en una o dos frases.

## Alternativas
Opciones descartadas y por qué, una línea cada una.

## Consecuencias
Qué implica para el código y qué riesgos se aceptan.
```
