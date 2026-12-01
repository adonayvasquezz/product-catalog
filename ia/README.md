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
| 0 | Carpetas independientes, npm, `src/`, código en inglés, `.env` único, Docker solo para la BD, Tailwind | Aceptado | Opciones más simples que cumplen el PDF ([0002](../docs/decisiones/0002-estructura-del-repositorio.md), [0004](../docs/decisiones/0004-variables-de-entorno.md)–[0006](../docs/decisiones/0006-estilos-tailwind.md)) |
| 0 | Seguir con Node 24 y declarar `engines >=22` | Descartado | Se prefirió instalar Node 22 para desarrollar con la versión del evaluador ([0003](../docs/decisiones/0003-version-de-node.md)) |
| 0 | API en CommonJS + Jest para cumplir HU-E1 | Descartado | Se eligió la plantilla por defecto de Nest 12, ESM + Vitest ([0007](../docs/decisiones/0007-plantillas-api-y-front.md)) |
| 0 | Incluir las guías oficiales de Nest y Next para agentes; sin funciones opcionales | Aceptado | Ayudan a usar APIs de versiones recientes ([0007](../docs/decisiones/0007-plantillas-api-y-front.md)) |
| 0 | Limpiar las plantillas: quitar `@nestjs/mau`, el script `deploy` y la sección de Observe; `@types/node ^22` | Pendiente de revisión | Lo aplicó la IA por los principios de AGENTS.md (sin dependencias innecesarias) |
| 0 | Generar el lockfile de la API con npm 11 para esquivar un fallo de npm 10 | Pendiente de revisión | Lo aplicó la IA; con el lockfile, npm 10 instala bien ([02-hito-0](prompts/02-hito-0.md)) |
| 1 | ORM Drizzle | Descartado | Se eligió Prisma ([0009](../docs/decisiones/0009-orm-prisma.md)) |
| 1 | UPC como texto con `CHECK`, contraseñas con hash, tabla de importación (desviaciones conscientes del PDF) | Aceptado | Evitan perder ceros del UPC, exponer contraseñas y perder filas del CSV ([0012](../docs/decisiones/0012-upc-como-texto.md)–[0014](../docs/decisiones/0014-tabla-de-importacion.md)) |
| 1 | `process.loadEnvFile`, migraciones con comando, cliente generado al instalar, modelo con categoría derivada | Aceptado | Sin dependencias extra y una sola fuente de verdad ([0009](../docs/decisiones/0009-orm-prisma.md)–[0011](../docs/decisiones/0011-modelo-de-datos.md)) |
| 1 | Prisma 7.10.1 en vez de la 8 RC; columna `raw_line`; `.env` cargado en `config.ts` | Pendiente de revisión | Ajustes de la IA durante la implementación ([03-hito-1](prompts/03-hito-1.md)) |
| 2 | Carga con comando `npm run db:load` | Descartado | Se prefirió el endpoint `POST /load` sin token que sugiere el PDF ([0015](../docs/decisiones/0015-carga-por-endpoint.md)) |
| 2 | Al repetir la carga, respetar la BD | Descartado | Se prefirió que el CSV, "fuente oficial del negocio", sobrescriba los productos ([0017](../docs/decisiones/0017-recarga-el-csv-sobrescribe.md)) |
| 2 | Tratamiento de filas: normalizar formato, nunca adivinar | Modificado | Se aceptó y se agregó convertir fechas en otro formato si se entienden ([0018](../docs/decisiones/0018-validacion-de-filas-del-csv.md)) |
| 2 | csv-parse como lector | Aceptado | Maneja comillas y da la línea original ([0016](../docs/decisiones/0016-lector-csv.md)) |
| 2 | Usuarios solo se crean si faltan; advertencias de normalización; reseteo de contraseñas al hito 3 | Pendiente de revisión | Ajustes de la IA durante la implementación ([04-hito-2](prompts/04-hito-2.md)) |
