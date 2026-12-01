# 01 · Plan inicial

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** [`planes/plan-por-hitos.md`](../planes/plan-por-hitos.md), [`AGENTS.md`](../../AGENTS.md) y la decisión [`0001`](../../docs/decisiones/0001-estructura-documentacion.md)

## Prompt

> Lee el archivo PDF con los requerimientos del proyecto y arma un plan por hitos para trabajar ordenada e incrementalmente en el proyecto. Las tecnologias que usaremos son Next.js, Nest.js, PostgreSQL y Docker como puedes ver en el documento. La fuente de verdad es el documento y cualquier decision tecnica y de arquitectura que no quede clara me la tienes que consultar. Documentaremos todo el proceso de desarrollo en una carpete /ai No hagas codigo ahora, solo el plan de tal manera que podamos ir trabajando incrementalmente en cada bloque. De preferencia has las preguntas cuando vayamos en cada bloque a menos que sea bloqueante.
> Quiero que el código este ordenado, pero que no sea complejo de leer, que sea facil de entender al dar un vistazo.
> Quiero que haya una jerarquía de información de documentación para que sea rápida y entendible la lectura de información y entender el proyecto para un humano, asi como donde se debe tocar para hacer un cambio por ejemplo sin el riesgo de duplicar código cuando se quiera hacer un cambio futuro.
>
> Hay que ir documentando cada decision tomada.
>
> Preguntame siempre sobre decisiones tecnicas, sugiriendome lo ideal y sus pros y contras resumido.
>
> Siguiendo la instrucción anterior te dejo los principios que usaremos: *(los principios se guardaron tal cual en [`AGENTS.md`](../../AGENTS.md#principios))*
>
> Guardar estos principios en un AGENTS.md

## Extracto de la conversación

La IA leyó el PDF, el CSV, `docker-compose.yml`, `.env.example` y el README entregado. Antes de escribir los archivos planteó tres preguntas que bloqueaban la estructura de la documentación:

| Pregunta | Opción recomendada por la IA | Respuesta |
|---|---|---|
| El PDF exige `ia/` y el prompt dice `/ai`: ¿cuál usamos? | `ia/`, como el PDF | `ia/` |
| ¿Cómo organizamos los 4 niveles de documentación? | `docs/` para los niveles 2–4 e `ia/` solo para el uso de IA | `docs/` + `ia/` |
| ¿Formato del registro de decisiones? | Un archivo por decisión con un índice | Un archivo por decisión |

Durante el análisis, la IA también revisó el CSV con scripts de solo lectura (conteo de columnas, pares categoría/subcategoría y dígito verificador UPC-A). Los hallazgos están en el plan.
