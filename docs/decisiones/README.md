# Decisiones técnicas

Nivel 4 de la documentación: por qué se eligió cada solución. Hay un archivo por decisión tomada; las decisiones pendientes viven en el [plan por hitos](../../ia/planes/plan-por-hitos.md).

| # | Decisión | Estado | Hito |
|---|---|---|---|
| [0001](0001-estructura-documentacion.md) | Estructura de la documentación | Aceptada | Plan |
| [0002](0002-estructura-del-repositorio.md) | Estructura del repositorio: `api/` y `web/` independientes, npm, `src/`, código en inglés | Aceptada | 0 |
| [0003](0003-version-de-node.md) | Node 22 LTS | Aceptada | 0 |
| [0004](0004-variables-de-entorno.md) | Un único `.env` en la raíz, versionado | Aceptada | 0 |
| [0005](0005-docker-solo-bd.md) | Docker solo para la BD durante el desarrollo | Completada por 0036 | 0 |
| [0006](0006-estilos-tailwind.md) | Estilos del Front con Tailwind CSS | Aceptada | 0 |
| [0007](0007-plantillas-api-y-front.md) | Plantillas: API en ESM con Vitest, Front con App Router; guías oficiales para agentes de IA | Aceptada | 0 |
| [0008](0008-requisitos-fuera-del-repositorio.md) | El PDF de requisitos fuera del repositorio | Aceptada | 0 |
| [0009](0009-orm-prisma.md) | ORM: Prisma 7, cliente generado al instalar, migraciones con comando explícito | Aceptada | 1 |
| [0010](0010-carga-del-env-en-la-api.md) | Carga del `.env` en la API con `process.loadEnvFile` | Aceptada | 1 |
| [0011](0011-modelo-de-datos.md) | Modelo de datos: la categoría del producto se deriva de su subcategoría | Aceptada | 1 |
| [0012](0012-upc-como-texto.md) | UPC como texto de 12 dígitos (R11) | Aceptada | 1 |
| [0013](0013-contrasenas-con-hash.md) | Contraseñas con hash y comando de reseteo (R4) | Aceptada | 1 |
| [0014](0014-tabla-de-importacion.md) | Tabla de importación con todas las filas del CSV (R12) | Aceptada | 1 |
| [0015](0015-carga-por-endpoint.md) | Carga inicial por endpoint `POST /load` sin token (R13) | Reemplazada por 0035 | 2 |
| [0016](0016-lector-csv.md) | Lector CSV: csv-parse | Aceptada | 2 |
| [0017](0017-recarga-el-csv-sobrescribe.md) | Al repetir la carga, el CSV sobrescribe los productos | Aceptada | 2 |
| [0018](0018-validacion-de-filas-del-csv.md) | Validación y normalización de las filas del CSV | Aceptada | 2 |
| [0019](0019-autenticacion-con-guards-propios.md) | Autenticación con `@nestjs/jwt`, guard global y `@Roles` por endpoint | Aceptada | 3 |
| [0020](0020-secreto-jwt-desde-el-front.md) | El secreto JWT lo envía el Front (R2) | Reemplazada por 0032 | 3 |
| [0021](0021-mensajes-de-login-especificos.md) | Mensajes de login específicos (R5) | Reemplazada por 0033 | 3 |
| [0022](0022-token-segun-el-metodo.md) | Token en el header en GET y en el body en escrituras (R6) | Aceptada | 3 |
| [0023](0023-eliminar-con-delete.md) | Eliminar con `DELETE /products/:id`, sin el GET del PDF (R7) | Aceptada | 3 |
| [0024](0024-cumplir-login-get-sin-expiracion-y-cors.md) | Login por GET, token sin expiración y CORS abierto (R1, R3, R14) | Reemplazada por 0032, 0033 y 0034 | 3 |
| [0025](0025-auditoria-la-fija-la-api.md) | La auditoría del producto la fija la API (R8) | Aceptada | 4 |
| [0026](0026-detalle-de-errores-segun-el-env.md) | Detalle de los errores inesperados según `ERROR_DETAILS` (R9) | Actualizada por 0034 | 4 |
| [0027](0027-validacion-con-zod.md) | Validación con zod | Aceptada | 4 |
| [0028](0028-contrato-de-la-api-de-productos.md) | Contrato de la API de productos: PATCH, respuesta plana y códigos de error | Aceptada | 4 |
| [0029](0029-arquitectura-del-front.md) | Arquitectura del Front: todo en el cliente, un cliente HTTP y un módulo de sesión | Aceptada | 5 |
| [0030](0030-validacion-del-front-con-zod.md) | Formulario con estado propio y validación con zod | Aceptada | 5 |
| [0031](0031-fechas-en-utc-en-pantalla.md) | Fechas en UTC en pantalla | Aceptada | 5 |
| [0032](0032-secreto-jwt-solo-en-la-api.md) | Secreto JWT solo en la API y tokens de 8 horas (R2, R3) | Aceptada | Seguridad |
| [0033](0033-login-seguro.md) | Login por POST, mensaje genérico y límite de intentos (R1, R5) | Aceptada | Seguridad |
| [0034](0034-errores-sin-detalle-y-cors-del-front.md) | Errores sin detalle técnico y CORS solo para el Front (R9, R14) | Aceptada | Seguridad |
| [0035](0035-carga-solo-admin-y-usuarios-al-arrancar.md) | `POST /load` solo para admin; usuarios iniciales al arrancar (R13) | Aceptada | Seguridad |
| [0036](0036-health-y-api-en-docker.md) | `/health` propio y la API en docker-compose con el perfil `app` (HU-E2) | Aceptada | 8 |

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
