# 0008 · El PDF de requisitos fuera del repositorio

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 0

## Contexto

El PDF de la prueba técnica venía en el paquete inicial y se versionó en el primer commit. Lo necesario para trabajar ya está recogido en el [plan por hitos](../../ia/planes/plan-por-hitos.md) y en estas decisiones.

## Decisión

El PDF sale del repositorio. Queda una copia local junto a la carpeta del proyecto (`../PruebaTecnica_Productos_UPC.pdf`), que se consulta cuando hace falta el texto exacto de un requisito.

## Alternativas

- **Mantenerlo en el repositorio:** todo queda en un solo lugar, pero se publica un documento que no forma parte del código.

## Consecuencias

- La documentación cita el PDF por sección ("PDF §7", "HU-02 #5") sin enlazarlo.
- El PDF sigue existiendo en el historial de git (primer commit) mientras ese historial no se reescriba.
