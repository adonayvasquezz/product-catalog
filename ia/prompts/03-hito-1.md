# 03 · Hito 1: modelo de datos y migraciones

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0009 a 0014](../../docs/decisiones/README.md), esquema de Prisma y migración inicial

## Prompt

> Listo, que sigue?

La IA tomó el hito 1 del [plan](../planes/plan-por-hitos.md). Antes de proponer el ORM leyó la guía oficial de datos de Nest 12 incluida en `api/.claude/skills/`, revisó las versiones publicadas en npm y generó una plantilla de `prisma init` en una carpeta temporal para conocer la configuración exacta de Prisma 7.

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| ORM | Drizzle | **Prisma** |
| Tipo del UPC (R11) | Texto de 12 dígitos con `CHECK` | Texto de 12 dígitos |
| Contraseñas (R4) | Hash con scrypt y comando de reseteo | Hash y comando de reseteo |
| Filas inválidas del CSV (R12) | Tabla de importación con todas las filas | Tabla de importación |
| Carga del `.env` en la API | `process.loadEnvFile` | `process.loadEnvFile` |
| Cuándo aplicar migraciones | Comando explícito | Comando explícito |
| ¿Versionar el cliente generado de Prisma? | No: generarlo en el `postinstall` | Generarlo al instalar |
| Modelo de tablas (con vista previa) | Categoría derivada de la subcategoría | Aceptado |

## Ajustes de la IA durante la implementación

- **Versión de Prisma:** la etiqueta `latest` de npm apunta a 8.0.0-rc; se usó 7.10.1, la última estable.
- **`raw_line` en `import_rows`:** además de las 9 columnas del CSV, se guarda la línea original completa. La fila 118 trae una coma sin comillas y sus columnas quedan desplazadas; solo la línea original la conserva tal cual.
- **Carga del `.env` en `config.ts`, no en `main.ts`:** con ESM, los imports se evalúan antes que el cuerpo de `main.ts`, así que el `.env` debe cargarse en el mismo módulo que lee las variables.
- **npm 11 y scripts de instalación:** npm 11 bloqueó los scripts de `prisma` y `@prisma/engines`. Se aprobaron con `npm install-scripts approve` (queda en `allowScripts` del `package.json`).

## Verificación

- La migración crea las 6 tablas en una base de datos nueva y vacía (creada y borrada para la prueba).
- En una transacción revertida: `010433218194` entra; `10433218194` y `32871O122691` los rechaza el `CHECK`; un UPC repetido lo rechaza el índice único; una subcategoría inexistente, la llave foránea.
- `prisma migrate diff` no ve diferencias: Prisma no intentará borrar el `CHECK` agregado a mano.
- Build, linter y pruebas de la API pasan; `PrismaService` consulta la BD real.
