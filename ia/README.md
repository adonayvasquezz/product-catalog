# Uso de IA

Registro del uso de inteligencia artificial en esta prueba, como pide el PDF (§10).

## Herramientas

| Herramienta | Para qué se usó |
|---|---|
| Claude Code (app de escritorio, modelo Claude Opus 5.5) | Lectura del PDF y del CSV, plan por hitos, documentación e implementación asistida |

## Cómo se trabajó

- Primero, la IA leyó el PDF y el CSV y armó un [plan por hitos](planes/plan-por-hitos.md). Ahí listó 15 requisitos riesgosos (R1–R15) y unas 20 filas problemáticas del CSV, antes de escribir código.
- Cada hito sigue el ciclo de [`AGENTS.md`](../AGENTS.md#ciclo-de-cada-hito): la IA propone y el desarrollador decide.
- Las decisiones técnicas se consultan siempre, con la opción recomendada y sus pros y contras. La respuesta queda en [`docs/decisiones/`](../docs/decisiones/README.md).
- La IA no hace commits: sugiere los mensajes (Conventional Commits) y el desarrollador los hace.
- Cada cambio se verifica en la práctica: `curl` contra la API, el navegador para el Front y consultas a la BD. Lo verificado queda en cada prompt.

## Resumen del criterio aplicado

- **El desarrollador no siempre siguió a la IA.** Eligió Prisma en vez de Drizzle, ESM + Vitest en vez de Jest, `PATCH` en vez de `PUT` y que la recarga sobrescriba con el CSV. Al principio también eligió cumplir el PDF al pie de la letra en seguridad (R2, R5). Cada caso está en la tabla de abajo.
- **Cambio de criterio a mitad de la prueba.** Al releer el correo (las historias las escribió un PO no técnico), el desarrollador decidió corregir los requisitos inseguros que antes había aceptado ([09](prompts/09-correcciones-de-seguridad.md)).
- **Errores de la IA detectados al verificar y corregidos:** el comando de reseteo guardaba `Manager123^!` en lugar de `Manager123!` ([05](prompts/05-hito-3.md)); `@next/env` no pasaba las variables al navegador; la plantilla de Next había activado Cache Components en contra de lo decidido; y la caché de Turbopack servía CSS viejo ([07](prompts/07-hito-5.md)).
- **Trampas del CSV y del PDF detectadas por la IA:** el UPC numérico pierde ceros, `new Date()` acepta el 30 de febrero, y un `GET` no puede llevar body. Están en [el plan](planes/plan-por-hitos.md).

## Contenido

- [`planes/plan-por-hitos.md`](planes/plan-por-hitos.md): plan generado al inicio, con el estado de cada hito.
- [`prompts/`](prompts/): un archivo por etapa, con el prompt, las decisiones consultadas, los ajustes de la IA y la verificación:
  [01 plan](prompts/01-plan-inicial.md) · [02 hito 0](prompts/02-hito-0.md) · [03 hito 1](prompts/03-hito-1.md) · [04 hito 2](prompts/04-hito-2.md) · [05 hito 3](prompts/05-hito-3.md) · [06 hito 4](prompts/06-hito-4.md) · [07 hito 5](prompts/07-hito-5.md) · [08 hito 6](prompts/08-hito-6.md) · [09 seguridad](prompts/09-correcciones-de-seguridad.md) · [10 hito 7](prompts/10-hito-7.md) · [11 extras](prompts/11-hito-8.md) · [12 mejoras visuales](prompts/12-mejoras-visuales.md)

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
| 2 | Usuarios iniciales: solo se crean si faltan | Aceptado | Tras la explicación de la IA: una carga pública no debe restablecer la contraseña del admin ([05-hito-3](prompts/05-hito-3.md)) |
| 2 | Advertencias de normalización; reseteo de contraseñas al hito 3 | Pendiente de revisión | Ajustes de la IA durante la implementación ([04-hito-2](prompts/04-hito-2.md)) |
| 3 | R2: secreto solo en la API | Descartado | El usuario prefirió seguir el PDF y dejar constancia del riesgo y de la corrección obligatoria antes de desplegar ([0020](../docs/decisiones/0020-secreto-jwt-desde-el-front.md)) |
| 3 | R5: mensaje genérico en el login | Descartado | Se cumple HU-03 #2 tal cual ([0021](../docs/decisiones/0021-mensajes-de-login-especificos.md)) |
| 3 | R6: leer el token del header o del body | Modificado | El usuario propuso eliminar con `DELETE`, lo que vuelve coherente la regla estricta por método ([0022](../docs/decisiones/0022-token-segun-el-metodo.md), [0023](../docs/decisiones/0023-eliminar-con-delete.md)) |
| 3 | `@nestjs/jwt` con guards propios, roles por decorador, R1/R3/R14 tal cual | Aceptado | ([0019](../docs/decisiones/0019-autenticacion-con-guards-propios.md), [0024](../docs/decisiones/0024-cumplir-login-get-sin-expiracion-y-cors.md)) |
| 3 | Comando de reseteo con la contraseña como argumento | Corregido por la IA | Fallaba en Windows (`!` → `^!`); ahora pide la contraseña por consola ([05-hito-3](prompts/05-hito-3.md)) |
| 3 | Quitar el ejemplo de la plantilla; 400 si faltan datos en el login; 404 de categoría | Pendiente de revisión | Ajustes de la IA durante la implementación ([05-hito-3](prompts/05-hito-3.md)) |
| 4 | Auditoría fijada por la API, detalle de errores con `ERROR_DETAILS`, validación con zod | Aceptado | ([0025](../docs/decisiones/0025-auditoria-la-fija-la-api.md)–[0027](../docs/decisiones/0027-validacion-con-zod.md)) |
| 4 | Editar con PUT | Modificado | El usuario eligió PATCH, con los 3 campos obligatorios siempre y los opcionales parciales, pensando en datos futuros del CSV ([0028](../docs/decisiones/0028-contrato-de-la-api-de-productos.md)) |
| 4 | Esquema único para POST y PATCH; 400 como lista; `@CurrentUser()`; filtro probado con `showDetails` | Pendiente de revisión | Ajustes de la IA durante la implementación ([06-hito-4](prompts/06-hito-4.md)) |
| 5 | `fetch` con cliente propio, estado propio + zod, fechas en UTC, estructura del Front | Aceptado | ([0029](../docs/decisiones/0029-arquitectura-del-front.md)–[0031](../docs/decisiones/0031-fechas-en-utc-en-pantalla.md)) |
| 5 | Cargar el `.env` con `@next/env` | Corregido por la IA | No funcionaba (Next pisa las variables); se usa `process.loadEnvFile` como en la API ([07-hito-5](prompts/07-hito-5.md)) |
| 5 | Quitar Cache Components que activó la plantilla; renombrar a `NEXT_PUBLIC_JWT_SECRET` | Pendiente de revisión | Alinea el Front con las decisiones 0007 y 0020 ([07-hito-5](prompts/07-hito-5.md)) |
| 6 | `AdminOnly` en crear y editar; `DeleteProductButton` compartido; confirmación por `?mensaje=` | Pendiente de revisión | Ajustes de la IA durante la implementación ([08-hito-6](prompts/08-hito-6.md)) |
| Seguridad | Secreto JWT solo en la API (lo había recomendado en el hito 3) | Aceptado | El usuario releyó el correo: las historias las escribió un PO no técnico, así que eran errores ([0032](../docs/decisiones/0032-secreto-jwt-solo-en-la-api.md)) |
| Seguridad | Token de 8 h; login por POST con mensaje genérico y límite de intentos; errores sin detalle; CORS solo del Front | Aceptado | ([0032](../docs/decisiones/0032-secreto-jwt-solo-en-la-api.md)–[0034](../docs/decisiones/0034-errores-sin-detalle-y-cors-del-front.md)) |
| Seguridad | `POST /load` público solo mientras no haya usuarios | Descartado | Se prefirió exigir siempre admin y crear los usuarios al arrancar ([0035](../docs/decisiones/0035-carga-solo-admin-y-usuarios-al-arrancar.md)) |
| Seguridad | Límite de 10 intentos por minuto; login en tiempo constante; secreto de 64 caracteres | Pendiente de revisión | Ajustes de la IA durante la implementación ([09-correcciones-de-seguridad](prompts/09-correcciones-de-seguridad.md)) |
| 7 | Cerrar lo obligatorio y hacer push antes de los extras; documentar los pendientes de seguridad en vez de seguir corrigiendo | Aceptado | Por el tiempo que quedaba ([10-hito-7](prompts/10-hito-7.md)) |
| 8 | Pruebas con Vitest (34), `/health` propio, API en Docker con el perfil opcional `app` | Aceptado | ([11-hito-8](prompts/11-hito-8.md), [0036](../docs/decisiones/0036-health-y-api-en-docker.md)) |
