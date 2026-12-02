# Implementación

Nivel 3 de la documentación: cómo funcionan las partes importantes y dónde modificarlas.

| Parte | Documento |
|---|---|
| Base de datos: esquema, migraciones y conexión | [base-de-datos.md](base-de-datos.md) |
| Carga inicial del CSV (`POST /load`) | [carga-inicial.md](carga-inicial.md) |
| Autenticación, roles y reseteo de contraseñas | [autenticacion.md](autenticacion.md) |
| API de productos (CRUD, validaciones y errores) | [productos.md](productos.md) |
| Front: sesión, cliente HTTP y pantallas | [frontend.md](frontend.md) |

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
| Cambiar los usuarios iniciales | `api/src/auth/initial-users.ts` | Se crean al arrancar la API, solo si no existen |
| Abrir una ruta sin token | `@Public()` en el controlador | Todas las rutas exigen token por defecto |
| Limitar una ruta al admin | `@Roles('admin')` en el controlador | Obligatorio en todo endpoint de escritura |
| Cambiar cómo se valida el token o dónde se lee | `api/src/auth/auth.guard.ts` | El secreto y la duración: `api/src/auth/auth.module.ts` y `config.ts` |
| Restablecer una contraseña | `npm run user:reset-password -- <email>` (en `api/`) | Pide la contraseña nueva por consola |
| Cambiar qué datos acepta un producto | `api/src/products/products.schemas.ts` | Lo usan POST y PATCH |
| Cambiar una regla de negocio del producto | `api/src/products/products.service.ts` | P. ej. la de subcategoría y categoría |
| Cambiar la forma de la respuesta de un producto | `api/src/products/product-response.ts` | Único punto donde se arma |
| Agregar un dato opcional al producto | Varios archivos, en orden | [Pasos](productos.md#agregar-un-dato-opcional-nuevo-al-producto) |
| Mostrar u ocultar el detalle de los errores 500 | `ERROR_DETAILS` en el `.env` | `false` al desplegar |
| Cambiar la URL de la API que usa el Front | `NEXT_PUBLIC_API_URL` en el `.env` | Reiniciar `npm run dev`: se fija al compilar |
| Agregar una llamada a la API desde el Front | `web/src/lib/api.ts` | Ninguna pantalla usa `fetch` directamente |
| Cambiar el aspecto de botones y campos | `web/src/components/ui.tsx` | |
| Cambiar cómo se guarda o lee la sesión | `web/src/lib/session.ts` | |
| Cambiar una regla de validación del producto | `api/src/products/products.schemas.ts` **y** `web/src/lib/product-schema.ts` | Están duplicadas a propósito ([0030](../decisiones/0030-validacion-del-front-con-zod.md)) |
| Cambiar los campos o el comportamiento del formulario | `web/src/components/ProductForm.tsx` | Se usa al crear y al editar |
| Cambiar las columnas de la tabla | `web/src/app/products/page.tsx` | |
| Agregar un chequeo al estado del sistema | `api/src/health/health.controller.ts` | Lo usa el healthcheck de docker-compose |
| Cambiar cómo corre la API en Docker | `api/Dockerfile` y el servicio `api` de `docker-compose.yml` | Perfil `app` |
| Agregar una prueba | Un `*.spec.ts` junto al archivo que prueba | `npm test` en `api/` |
| Agregar una dependencia a la API | `cd api` y `npx npm@11 install <paquete>` | Ver la nota siguiente |

## Dependencias de la API y npm 10

El npm 10.9 que trae Node 22 falla al resolver desde cero las dependencias opcionales de Vitest 4, con el error `Cannot read properties of null (reading 'edgesOut')`.

- **Instalar** (`npm install` o `npm ci`) funciona, porque usa el `package-lock.json` versionado.
- **Agregar o actualizar** dependencias de la API: usar npm 11 sin cambiar el npm global: `npx npm@11 install <paquete>`.
- npm 11 bloquea los scripts de instalación de las dependencias hasta aprobarlos. Si un paquete los necesita (como `prisma`), se aprueban con `npx npm@11 install-scripts approve <paquete>`, que los registra en `allowScripts` del `package.json`. npm 10 los ejecuta siempre.
