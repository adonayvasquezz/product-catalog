# Implementación

Nivel 3 de la documentación: cómo funcionan las partes importantes y dónde modificarlas.

| Parte | Documento |
|---|---|
| Base de datos: esquema, migraciones y conexión | [base-de-datos.md](base-de-datos.md) |
| Carga inicial del CSV (`POST /load`) | [carga-inicial.md](carga-inicial.md) |

## ¿Dónde cambio…?

| Quiero… | Dónde | Notas |
|---|---|---|
| Cambiar una variable de entorno | `.env` (raíz) | Única fuente para BD, API y Front ([0004](../decisiones/0004-variables-de-entorno.md)) |
| Leer una variable nueva en la API | `api/src/config.ts` | El resto de la API importa `config`, nunca `process.env` |
| Cambiar el puerto de la API | `PORT` en el `.env` | 3000 por defecto (`api/src/config.ts`) |
| Cambiar el puerto del Front | `web/package.json`, scripts `dev` y `start` | |
| Cambiar tablas o columnas | `api/prisma/schema.prisma` + una migración | Pasos en [base-de-datos.md](base-de-datos.md#cambiar-el-esquema) |
| Cambiar cómo se valida una fila del CSV | `api/src/import/csv-row.ts` | Reglas entre filas: `import-plan.ts` ([detalle](carga-inicial.md#cambios-frecuentes)) |
| Cambiar la regla del UPC | `api/src/products/upc.ts` | Aplica a la carga y a la API |
| Cambiar el formato de las fechas | `api/src/common/dates.ts` | Único lugar que lee y escribe fechas UTC |
| Cambiar los usuarios iniciales | `api/src/import/initial-users.ts` | Solo se crean si no existen |
| Agregar una dependencia a la API | `cd api` y `npx npm@11 install <paquete>` | Ver la nota siguiente |

## Dependencias de la API y npm 10

El npm 10.9 que trae Node 22 falla al resolver desde cero las dependencias opcionales de Vitest 4, con el error `Cannot read properties of null (reading 'edgesOut')`.

- **Instalar** (`npm install` o `npm ci`) funciona, porque usa el `package-lock.json` versionado.
- **Agregar o actualizar** dependencias de la API: usar npm 11 sin cambiar el npm global: `npx npm@11 install <paquete>`.
- npm 11 bloquea los scripts de instalación de las dependencias hasta aprobarlos. Si un paquete los necesita (como `prisma`), se aprueban con `npx npm@11 install-scripts approve <paquete>`, que los registra en `allowScripts` del `package.json`. npm 10 los ejecuta siempre.
