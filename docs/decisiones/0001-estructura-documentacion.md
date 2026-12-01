# 0001 · Estructura de la documentación

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** Plan

## Contexto

Queremos documentación en cuatro niveles (visión general, arquitectura, implementación y decisiones), rápida de leer y sin duplicados. El PDF (§10) exige además una carpeta `ia/` en la raíz con `README.md`, `prompts/` y `planes/`. En el prompt inicial se había escrito `/ai`.

## Decisión

| Nivel | Ubicación |
|---|---|
| 1. Visión general | `README.md` |
| 2. Arquitectura | `docs/arquitectura.md` |
| 3. Implementación | `docs/implementacion/` |
| 4. Decisiones | `docs/decisiones/`, un archivo por decisión con un índice |
| Uso de IA | `ia/` (nombre exigido por el PDF) |
| Principios y reglas de trabajo | `AGENTS.md` |

Cada dato vive en un solo lugar y los demás documentos enlazan a él.

## Alternativas

- **Carpeta `ai/`:** incumple el PDF, y el evaluador busca `ia/`.
- **Todo dentro de `ia/`:** mezcla la documentación del proyecto con el registro de IA y esconde la arquitectura.
- **Un solo `decisiones.md`:** crecería rápido (se prevén más de 15 decisiones) y sería más difícil enlazar una decisión concreta.

## Consecuencias

- Hay dos carpetas de documentación, cada una con un propósito distinto.
- Cada decisión se puede enlazar desde el README (sección *Supuestos y decisiones*) o desde un comentario en el código.
- Los archivos de los niveles 2 y 3 se crean cuando exista código que documentar (hito 0 en adelante), para no dejar documentos vacíos.
