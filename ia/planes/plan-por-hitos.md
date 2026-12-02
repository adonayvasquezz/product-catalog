# Plan por hitos

Plan para construir el Catálogo de Productos UPC de forma incremental. Fuente de verdad: el PDF de la prueba técnica, que no está en el repositorio ([dónde encontrarlo](../../AGENTS.md#contexto-en-30-segundos)). Reglas de trabajo: [`AGENTS.md`](../../AGENTS.md).

- **Generado por:** Claude (Claude Code), a partir del prompt [`01-plan-inicial`](../prompts/01-plan-inicial.md).
- **Estado:** propuesta, pendiente de revisión. Las decisiones marcadas como *pendientes* se confirman al iniciar cada hito; las *propuestas preliminares* son solo un punto de partida.

## Prioridad

El PDF pide priorizar lo obligatorio (HU-01 a HU-04) y entregar antes de las 10:00 p. m. (hora de El Salvador). Por eso:

- Los hitos 0 a 7 cubren todo lo obligatorio, incluidos el README y la carpeta `ia/`, que también se evalúan.
- El hito 8 (extras) solo empieza con lo obligatorio cerrado.
- Si el tiempo se acorta, se recorta en este orden: extras, pulido visual del Front, documentación de nivel 3.

## Mapa de hitos

| Hito | Objetivo | Historias | Resultado verificable | Esfuerzo | Estado |
|---|---|---|---|---|---|
| 0 | Fundaciones del repositorio | — | BD *healthy*, API en :3000 y Front en :3001 responden | 0.5 h | Hecho |
| 1 | Modelo de datos y migraciones | HU-01 | Las migraciones crean el esquema desde una BD vacía | 0.75 h | Hecho |
| 2 | Carga inicial desde el CSV | HU-01 | Un comando carga el CSV, muestra el resumen y no duplica al repetirse | 1.5 h | Hecho |
| 3 | Autenticación, roles y categorías (API) | HU-03, HU-04 | Login devuelve el JWT; 401 sin token; 403 para manager | 1 h | Hecho |
| 4 | API de productos | HU-02, HU-04 | CRUD completo con 400, 404 y 409 correctos | 1.5 h | Hecho |
| 5 | Front: base, login y sesión | HU-03 | Login, sesión que sobrevive a la recarga, logout | 1 h | Hecho |
| 6 | Front: gestión de productos | HU-02, HU-04, HU-E3 | Listado, detalle, formulario y eliminación; manager sin acciones | 1.5 h | Hecho |
| 7 | Cierre de lo obligatorio | — | Entregables del PDF §10 completos y probados desde un clon limpio | 0.75 h | Hecho |
| 8 | Extras | HU-E1, HU-E2 | Pruebas automatizadas y endpoint `/health` | resto | En curso (HU-E1 hecho, HU-E3 en el hito 6) |

## Hito 0 · Fundaciones del repositorio

**Objetivo:** repositorio con la estructura base, las dos aplicaciones vacías arrancando y la BD arriba.

- Estructura raíz: `api/` (NestJS), `web/` (Next.js), `data/`, `docs/`, `ia/`, `docker-compose.yml`, `.env`.
- Crear la API con Nest CLI y el Front con `create-next-app` (puerto 3001).
- `.env` versionado, como pide el PDF ([R15](#requisitos-del-pdf-que-chocan-con-buenas-prácticas)).
- README de nivel 1 reorganizado (esqueleto) y primera versión de `docs/arquitectura.md`.
- Repositorio público remoto (GitHub, GitLab o Bitbucket): lo creas tú; aquí solo se conecta.

**Decisiones** (resueltas en [0002 a 0007](../../docs/decisiones/README.md))

- Organización: carpetas independientes `api/` y `web/`, o *workspaces* de npm/pnpm. Propuesta preliminar: independientes.
- Gestor de paquetes: npm o pnpm. Propuesta preliminar: npm (viene con Node; menos fricción para el evaluador).
- Versión de Node: el PDF pide 20 o 22 LTS y tienes 24 instalado. ¿Fijamos 22 en `.nvmrc` y `engines`?
- Variables de entorno: un `.env` en la raíz compartido o uno por aplicación (Next.js lee el de su propia carpeta).
- ¿API y Front dentro de `docker-compose.yml` desde ahora o solo la BD? Propuesta preliminar: solo la BD; la API entra en el hito 8 (HU-E2).
- Idioma del código (nombres de variables, archivos): inglés o español.

**Terminado cuando:** `docker compose up -d` deja la BD *healthy*, la API responde en `http://localhost:3000` y el Front en `http://localhost:3001`, y el README dice cómo hacerlo.

**Commits sugeridos:** `chore(repo): estructura base y documentación inicial` · `chore(api): crear proyecto NestJS` · `chore(web): crear proyecto Next.js` · `chore(env): variables de entorno del proyecto`

## Hito 1 · Modelo de datos y migraciones

**Objetivo:** esquema reproducible en PostgreSQL con las relaciones Categoría → SubCategoría → Producto (DoD de HU-01).

- ORM y conexión desde la API.
- Tablas: categorías, subcategorías, productos y usuarios (y la tabla de importación si se aprueba [R12](#requisitos-del-pdf-que-chocan-con-buenas-prácticas)).
- Llaves foráneas, índice único de UPC y migración inicial ejecutable con un comando.

**Decisiones** (resueltas en [0009 a 0014](../../docs/decisiones/README.md))

- ORM: Prisma o TypeORM. Propuesta preliminar: Prisma (esquema legible en un solo archivo, migraciones SQL generadas). TypeORM es la opción "nativa" de Nest.
- Tipo de dato del UPC: ver [R11](#requisitos-del-pdf-que-chocan-con-buenas-prácticas).
- Llave del producto: `id` interno autoincremental para `/products/:id` y UPC como llave natural única. El `Id` del CSV no sirve como llave porque se repite (filas 2 y 50); se guarda solo como referencia.
- ¿El producto guarda solo la subcategoría (la categoría se deriva) o ambas? Propuesta preliminar: solo la subcategoría, para que la categoría tenga una única fuente de verdad.
- Nombre de las categorías: el CSV solo trae códigos. ¿Usamos el código como nombre?
- Código de subcategoría único global (los códigos ya llevan el prefijo de su categoría, p. ej. `LAC-LEC`) o único por categoría.
- Contraseñas: ver [R4](#requisitos-del-pdf-que-chocan-con-buenas-prácticas).

**Terminado cuando:** desde una BD vacía (`docker compose down -v`) un comando crea todo el esquema y las restricciones existen en la BD.

**Commits sugeridos:** `feat(db): configurar ORM y conexión` · `feat(db): migración inicial del catálogo` · `feat(db): tabla de usuarios`

## Hito 2 · Carga inicial desde el CSV

**Objetivo:** cargar `data/productos.csv` completo, de forma repetible y con un resumen (HU-01 criterios 1 a 6).

- Lectura con un parser CSV real (hay descripciones con comas y comillas).
- Validación y normalización fila por fila (ver [Hallazgos del CSV](#hallazgos-del-csv)).
- Creación de categorías, subcategorías y productos sin duplicar al repetir la carga.
- Creación de los usuarios `admin@prueba.local` y `manager@prueba.local`.
- Resumen final: categorías, subcategorías y productos cargados, y filas rechazadas con su motivo.

**Decisiones** (resueltas en [0015 a 0018](../../docs/decisiones/README.md))

- Mecanismo: comando o endpoint. Ver [R13](#requisitos-del-pdf-que-chocan-con-buenas-prácticas).
- Qué hacer con las filas inválidas. Ver [R12](#requisitos-del-pdf-que-chocan-con-buenas-prácticas) y la tabla de hallazgos.
- Normalizaciones permitidas (quitar espacios, pasar a mayúsculas) frente a rechazo estricto.
- ¿Validamos el dígito verificador del UPC-A? (116 de 117 códigos de 12 dígitos lo cumplen; la fila 106 no).
- Al repetir la carga, ¿se respetan los cambios hechos desde la app o el CSV los sobrescribe? Propuesta preliminar: respetarlos (solo se inserta lo que no existe).
- Librería CSV: `csv-parse` o `papaparse`. Propuesta preliminar: `csv-parse`.

**Terminado cuando:** el comando documentado carga el CSV, imprime el resumen, y una segunda ejecución no crea registros nuevos.

**Commits sugeridos:** `feat(load): leer y validar filas del CSV` · `feat(load): carga idempotente del catálogo` · `feat(load): crear usuarios iniciales` · `docs(load): documentar la carga inicial`

## Hito 3 · Autenticación, roles y categorías (API)

**Objetivo:** login con JWT y permisos por rol aplicados en la API (HU-03; HU-04 criterio 4). Las categorías son el primer recurso protegido con el que se prueban los guards.

- `GET /auth/login?username=…&password=…` → `{ accessToken }`, JWT HS256 con el rol incluido.
- Un guard de autenticación (401) y uno de rol (403), reutilizados por todos los recursos.
- `GET /categories` y `GET /categories/:categoryCode/subcategories`.
- CORS.

**Decisiones** (resueltas en [0019 a 0024](../../docs/decisiones/README.md)): [R1](#requisitos-del-pdf-que-chocan-con-buenas-prácticas), **R2 (la más importante)**, R3, R5, R6, R14 (R4 se resolvió en [0013](../../docs/decisiones/0013-contrasenas-con-hash.md)). Además:

- Librería: Nest 12 trae `@nestjs/authentication` oficial (guard global, `@Public()`, `PasswordHasher`), frente a `@nestjs/jwt` con guards propios. Si se adopta, `PasswordHasher` reemplazaría a `api/src/auth/password.ts`.
- `POST /load` debe quedar público al agregar la autenticación ([0015](../../docs/decisiones/0015-carga-por-endpoint.md)).
- Comando para que soporte restablezca contraseñas, pendiente desde [0013](../../docs/decisiones/0013-contrasenas-con-hash.md).

**Terminado cuando:** con `curl`, el login devuelve el token; sin token o con un token inválido se recibe 401; los dos roles pueden consultar categorías.

**Commits sugeridos:** `feat(auth): agregar login con JWT HS256` · `feat(auth): guards de token y rol` · `feat(categories): consulta de categorías y subcategorías` · `feat(api): habilitar CORS`

## Hito 4 · API de productos

**Objetivo:** CRUD de productos con validaciones y manejo de errores (HU-02 del lado de la API).

- `GET /products`, `GET /products/:id`, `POST /products`, `PUT`/`PATCH /products/:id`, `DELETE /products/:id` (en lugar del `GET /products/:id/delete` del PDF, [0023](../../docs/decisiones/0023-eliminar-con-delete.md)).
- `@Roles('admin')` en crear, editar y eliminar; aquí se verifica el 403 del manager.
- 400 con el campo que falla, 404 si el Id no existe, 409 si el UPC ya existe.
- La subcategoría debe pertenecer a la categoría enviada.
- Fechas en formato `YYYY-MM-DDTHH:mm:ssZ` desde un único formateador.
- Filtro global de errores.

**Decisiones** (resueltas en [0023](../../docs/decisiones/0023-eliminar-con-delete.md) y [0025 a 0028](../../docs/decisiones/README.md)): [R7](#requisitos-del-pdf-que-chocan-con-buenas-prácticas), R8, R9, R10. Además:

- `PUT`, `PATCH` o ambos apuntando al mismo servicio.
- Validación: `class-validator` (la de Nest) o `zod`. Propuesta preliminar: `class-validator`.
- Forma de la respuesta: campos planos (`categoryCode`, `subCategoryCode`) u objetos anidados.

**Terminado cuando:** cada endpoint funciona con un archivo `.http` o ejemplos `curl` que cubren éxito, 400, 401, 403, 404 y 409.

**Commits sugeridos:** `feat(products): listar y consultar detalle` · `feat(products): crear producto con validación de campos obligatorios` · `feat(products): editar producto` · `feat(products): eliminar producto` · `feat(api): filtro global de errores`

## Hito 5 · Front: base, login y sesión

**Objetivo:** pantalla de login, sesión persistente y logout (HU-03 criterios 4 y 6).

- Estructura de carpetas del Front y layout base.
- Un único cliente HTTP que agrega `X-Jwt-Secret` y el token donde corresponda (header en GET, body en mutaciones). Ninguna pantalla llama a `fetch` directamente.
- Un único módulo de sesión sobre `localStorage`.
- Rutas protegidas del lado del cliente y redirección al login.

**Decisiones pendientes**

- Estilos: resuelto en el hito 0, Tailwind ([0006](../../docs/decisiones/0006-estilos-tailwind.md)).
- Peticiones: `fetch` con estado propio, o TanStack Query / SWR.
- `NEXT_PUBLIC_JWT_SECRET`: depende de lo decidido en R2.

**Terminado cuando:** admin y manager inician sesión, la sesión sobrevive a una recarga y el logout vuelve al login.

**Commits sugeridos:** `feat(web): cliente HTTP de la API` · `feat(web): pantalla de login` · `feat(web): sesión persistente y logout`

## Hito 6 · Front: gestión de productos

**Objetivo:** pantallas de productos para admin y manager (HU-02 criterios 1 a 9, HU-04 criterios 1 a 3). Incluye HU-E3 porque el formulario ya necesita que la subcategoría pertenezca a la categoría elegida.

- Tabla con UpcDescription, UpcCode, Categoría, SubCategoría, fecha de alta y fecha de modificación.
- Detalle del producto.
- Formulario de crear y editar: listas dependientes Categoría → SubCategoría (al cambiar la categoría se limpia la subcategoría), errores por campo y aviso de UPC repetido.
- Eliminación con confirmación.
- Sin botones de crear, editar ni eliminar para manager.
- Mensajes de confirmación y de error de la API.

**Decisiones pendientes**

- Formularios: estado propio o `react-hook-form`. Propuesta preliminar: estado propio (un solo formulario pequeño).
- Reglas de validación compartidas entre API y Front (paquete compartido) o repetidas en ambos lados. Son pocas reglas, pero es lógica de negocio duplicada.
- Fechas en pantalla: UTC tal cual o convertidas a hora local.
- Campos de auditoría en el formulario: según lo decidido en R8.

**Terminado cuando:** se recorren HU-02 y HU-04 en el navegador con los dos usuarios.

**Commits sugeridos:** `feat(web): listado de productos` · `feat(web): detalle de producto` · `feat(web): formulario de producto` · `feat(web): eliminar producto con confirmación` · `feat(web): ocultar acciones de edición al rol manager`

## Hito 7 · Cierre de lo obligatorio

**Objetivo:** dejar la entrega lista aunque no se haga ningún extra.

- README con todo lo que pide el PDF §10: pasos para BD, API y Front; carga inicial; `.env`; credenciales y ejemplo de login; sección breve de *Supuestos y decisiones* que enlaza a `docs/decisiones/`.
- `docs/arquitectura.md` y `docs/implementacion/` al día, incluida una tabla de "¿Dónde cambio X?" para la defensa en vivo.
- `ia/README.md` con el registro de lo aceptado, modificado y descartado.
- Prueba desde cero: clon limpio → seguir el README al pie de la letra.
- Revisión del historial de commits y *push* al repositorio público.

**Terminado cuando:** otra persona puede levantar el proyecto solo con el README.

## Hito 8 · Extras (orden del PDF)

- **HU-E1 · Pruebas automatizadas:** el PDF pide Jest; se usará Vitest, la plantilla elegida para la API ([0007](../../docs/decisiones/0007-plantillas-api-y-front.md)). Reglas de productos (campos obligatorios, UPC único, subcategoría de su categoría) y autenticación (login, permisos por rol). Un comando documentado.
- **HU-E2 · `/health`:** estado de la API y de la BD, usado como *healthcheck* en `docker-compose.yml`. Implica decidir si la API (y el Front) se dockerizan.
- **HU-E3:** ya queda hecho en el hito 6; aquí solo se verifica.

**Decisiones pendientes:** endpoint `/health` propio o `@nestjs/terminus` (propuesta preliminar: propio, es un `SELECT 1`); qué servicios se dockerizan.

## Requisitos del PDF que chocan con buenas prácticas

El PDF pide varias cosas que, aplicadas al pie de la letra, son inseguras o contradictorias. Cada una se decide en su hito; la propuesta es solo el punto de partida.

> **Actualización:** las historias las redactó un Product Owner no técnico, así que estos requisitos se trataron como errores. R1, R2, R3, R5, R9, R13 y R14 se corrigieron en las decisiones [0032 a 0035](../../docs/decisiones/README.md). R15 (`.env` versionado) se mantiene para que el evaluador no tenga que configurar nada.

| # | Qué pide el PDF | Riesgo | Propuesta preliminar | Hito |
|---|---|---|---|---|
| R1 | Login por `GET` con usuario y contraseña en la URL (§7) | Las credenciales quedan en logs, historial del navegador y proxies | Cumplir el contrato exacto y no registrar la query string en los logs | 3 |
| R2 | La API firma y valida el JWT con el secreto que envía el Front en `X-Jwt-Secret`, guardado en `NEXT_PUBLIC_JWT_SECRET` (§7) | El secreto queda público en el código del navegador: cualquiera puede fabricar un token de admin | La API firma y valida solo con su `JWT_SECRET` del `.env`; el header se recibe pero no decide nada | 3 |
| R3 | Token sin expiración guardado en `localStorage` (§7) | Un token robado (p. ej. por XSS) sirve para siempre y no se puede revocar | Cumplir (requisito explícito) y documentar el riesgo | 3, 5 |
| R4 | Contraseñas legibles desde la BD para que soporte las consulte (§7) | Una fuga de la BD expone contraseñas que la gente reutiliza en otros servicios | Guardar el hash (bcrypt) y dar a soporte un comando para restablecer contraseñas | 1, 3 |
| R5 | El 401 del login dice si el usuario no existe o si la contraseña es incorrecta (HU-03 #2) | Permite averiguar qué usuarios existen | Decidir entre cumplir tal cual o un mensaje genérico | 3 |
| R6 | En crear, editar y eliminar, el token va en el body (campo `token`) (§7, HU-02 #9) | Dos formas de autenticar; además eliminar es un `GET`, y `fetch` no permite body en un `GET` | Un solo guard que lea el token del header o del body; el `GET …/delete` usa el header como cualquier GET | 3, 4 |
| R7 | Eliminar con `GET /products/:id/delete` desde un enlace (§9) | Un GET debe ser seguro: precargas del navegador, rastreadores o un enlace malicioso pueden borrar datos; además un `<a>` no puede enviar headers | Exponer el GET pedido y también `DELETE /products/:id`; el Front usa un botón con confirmación | 4, 6 |
| R8 | El Front envía `DateAdded`, `AddedBy`, `UpdatedDate` y `ModifiedBy` (HU-02 #7) | La auditoría se puede falsificar desde el cliente | La API fija esos valores con el usuario del token y la hora UTC; ignora los del body | 4 |
| R9 | Los errores inesperados devuelven el mensaje técnico completo (HU-02 #10) | Expone SQL, rutas internas y versiones | Log completo en el servidor con un id; al cliente, un mensaje y ese id (detalle completo solo en desarrollo) | 4 |
| R10 | El Front descarga el listado completo para detectar UPC repetidos (HU-02 #5) | No escala y no evita duplicados concurrentes | Cumplirlo como aviso rápido; la garantía real es el índice único en la BD y el 409 de la API | 4, 6 |
| R11 | Guardar el UPC como campo numérico (HU-01, notas) | Se pierden los ceros a la izquierda: `010433218194` (fila 102) y `10433218194` (fila 103) pasan a ser el mismo número | Texto de 12 caracteres con una restricción de 12 dígitos; o `bigint` con validación estricta y relleno con ceros al responder | 1 |
| R12 | Cargar todas las filas "tal como vienen" (HU-01 #3) con un CSV que incumple las reglas de negocio | Cumplir esa regla obliga a romper otras (UPC único, campos obligatorios, subcategoría de su categoría) | Guardar todas las filas crudas en una tabla de importación con su estado y motivo; al catálogo pasan solo las válidas | 1, 2 |
| R13 | Carga como `POST /load` sin token (§9, opcional) | Cualquiera puede relanzar la carga | Usar un comando (`npm run …`) en lugar de un endpoint | 2 |
| R14 | CORS abierto a cualquier origen (HU-03, notas) | Riesgo bajo (no hay cookies), pero innecesario | Cumplir, con el origen configurable por variable de entorno | 3 |
| R15 | Incluir el `.env` en el repositorio (§10) | Secretos versionados en git | Cumplir (son valores locales de prueba); quitar `JWT_EXPIRES_IN=1h`, que contradice el token sin expiración | 0 |

## Hallazgos del CSV

`data/productos.csv` tiene 120 filas, 5 categorías (`BEB`, `LAC`, `LIM`, `PAN`, `SNK`) y 17 subcategorías. Estas filas tienen problemas y probablemente están puestas a propósito. El tratamiento se decide en el hito 2.

| Fila (Id) | Problema | Tratamiento a decidir |
|---|---|---|
| 2 (repetida) | Fila idéntica repetida | Cargarla una sola vez |
| 50 (repetida) | Mismo `Id` que otra fila, con otro producto y otro UPC | Es un producto distinto: el `Id` del CSV no puede ser llave |
| 101 | Mismo UPC que la fila 9 (`731135748917`), con otra descripción | Conflicto: ¿gana la primera, la última, o se rechazan ambas? |
| 102 / 103 | `010433218194` y `10433218194` (11 dígitos); al rellenar con cero, la 103 coincide con la 102 pero es otro producto | La 103 no es un UPC válido; no se debe adivinar |
| 104 | `4.24E+11`: notación científica de Excel | Irrecuperable: rechazar |
| 105 | `32871O122691`: letra O en lugar de cero | Rechazar o corregir (adivinar es arriesgado) |
| 106 | `600133890832`: dígito verificador UPC-A inválido | Depende de si validamos el dígito verificador |
| 107 | Espacios alrededor del UPC | Quitar espacios |
| 108 | `lac` / `lac-yog` en minúsculas | Pasar a mayúsculas |
| 109, 110 | Descripción con coma entre comillas y con comillas escapadas | Son válidas; requieren un parser CSV real |
| 111 | Descripción vacía | La descripción no es obligatoria según las reglas: ¿se acepta? |
| 112 | Categoría `BEB` con subcategoría `LAC-LEC` (que es de `LAC`) | Incumple la regla: rechazar |
| 113 | Categoría vacía | Obligatoria: rechazar (¿o inferirla de la subcategoría?) |
| 114 | Subcategoría vacía | Obligatoria: rechazar |
| 115 | Fecha `2026-02-30` (no existe) | Rechazar. Ojo: `new Date()` de JS no falla, la convierte al 2 de marzo |
| 116 | Fecha `15/03/2026 10:00` (otro formato) | Rechazar o convertir |
| 117 | `UpdatedDate` anterior a `DateAdded` | ¿Rechazar o aceptar con advertencia? |
| 118 | Coma sin comillas en la descripción: la fila queda con 10 columnas | Rechazar (o reconstruir la descripción) |

## Detalles fáciles de pasar por alto

- **Formato de fechas:** debe ser exactamente `YYYY-MM-DDTHH:mm:ssZ`. `Date.toISOString()` agrega milisegundos (`.000Z`), así que hace falta un único formateador en la API.
- **Validación de fechas:** JS acepta fechas inexistentes y las corrige en silencio; hay que validar de forma estricta.
- **Variables `NEXT_PUBLIC_*`:** se fijan al compilar el Front, no al ejecutarlo.
- **`localStorage`:** solo existe en el navegador; las pantallas que dependen de la sesión son componentes de cliente.
- **Campo `token` en el body:** si la validación de Nest rechaza campos desconocidos, el DTO o el guard debe contemplarlo.
- **Orden de los códigos de error:** sin token o con token inválido, 401 antes que 403; Id no numérico, 400; Id inexistente, 404; UPC repetido, 409.
