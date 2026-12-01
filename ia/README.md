# Uso de IA

Registro del uso de inteligencia artificial en esta prueba, como pide el PDF (§10).

## Herramientas

| Herramienta | Para qué se usó |
|---|---|
| Claude Code (app de escritorio, modelo Claude Opus 5.5) | Lectura del PDF y del CSV, plan por hitos, documentación e implementación asistida |

## Cómo se trabajó

- Cada hito sigue el ciclo de [`AGENTS.md`](../AGENTS.md#ciclo-de-cada-hito): la IA propone y el desarrollador decide.
- Las decisiones técnicas se consultan siempre, con la opción recomendada y sus pros y contras. La respuesta queda en [`docs/decisiones/`](../docs/decisiones/README.md).
- La IA no hace commits ni cambia la arquitectura sin aprobación.

## Contenido

- [`prompts/`](prompts/): prompts usados y extractos relevantes de las conversaciones.
- [`planes/`](planes/): planes y diseños generados.

## Qué se aceptó, modificó o descartó

| Hito | Propuesta de la IA | Resultado | Por qué |
|---|---|---|---|
| Plan | Usar `ia/` en lugar de `/ai` | Aceptado | El PDF exige `ia/` y es la fuente de verdad |
| Plan | `docs/` para los niveles 2–4 e `ia/` solo para el uso de IA | Aceptado | Cada carpeta con un único propósito ([0001](../docs/decisiones/0001-estructura-documentacion.md)) |
| Plan | Un archivo por decisión técnica | Aceptado | Archivos cortos y fáciles de enlazar ([0001](../docs/decisiones/0001-estructura-documentacion.md)) |
| Plan | `CLAUDE.md` de una línea que importa `AGENTS.md` | Aceptado | Claude Code carga `CLAUDE.md` en cada sesión; así las reglas quedan en el repo y no en la memoria local de la IA |
| Plan | [Plan por hitos](planes/plan-por-hitos.md) (hitos 0 a 8) | Pendiente de revisión | — |
| Plan | Requisitos del PDF que chocan con buenas prácticas (R1–R15) y hallazgos del CSV | Pendiente | Se deciden uno a uno al iniciar cada hito |
