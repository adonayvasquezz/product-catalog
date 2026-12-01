# 0003 · Versión de Node

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 0

## Contexto

El PDF (§2) pide Node.js 20 LTS o 22 LTS. Node 20 quedó sin soporte en abril de 2026, y las versiones recientes de Prisma y TypeORM exigen Node 22 o superior. El equipo de desarrollo tenía Node 24 instalado.

## Decisión

Desarrollar con **Node 22 LTS**, instalado con nvm-windows. La versión se fija en `.nvmrc` (`22`) y en el campo `engines` (`>=22`) de cada `package.json`.

## Alternativas

- **Seguir con Node 24 y declarar `engines >=22`** (era la recomendación de la IA): evitaba tocar el entorno, pero no se probaba con la versión del evaluador hasta el final.
- **Node 20:** sin soporte y fuera del rango de los ORM actuales.

## Consecuencias

- Se desarrolla con la misma versión que usará el evaluador.
- nvm-windows cambia la versión de Node de todo el equipo; para volver a la anterior: `nvm use 24.15.0`.
