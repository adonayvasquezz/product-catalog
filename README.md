# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC. Carga el catálogo desde un CSV a PostgreSQL, expone una API REST y ofrece un Front para que usuarios autenticados lo consulten y administren.

Prueba técnica. Los requisitos vienen del documento de la prueba, que no se incluye en el repositorio.

## Stack

| Parte | Tecnología | Carpeta | Puerto |
|---|---|---|---|
| API | NestJS 12 (TypeScript, ESM) | `api/` | 3000 |
| Front | Next.js 16 (React 19, Tailwind CSS) | `web/` | 3001 |
| Base de datos | PostgreSQL 16 en Docker | `docker-compose.yml` | 5432 |

## Requisitos

- Node.js 22 LTS con npm (versión fijada en `.nvmrc`).
- Docker Desktop, o Docker Engine con Compose v2.

## Cómo levantarlo

Las variables de entorno ya están en `.env`. Está versionado a propósito: son valores locales de prueba.

**1. Base de datos**

```bash
docker compose up -d
docker compose ps          # el servicio "db" debe aparecer como (healthy)
```

**2. API** (http://localhost:3000)

```bash
cd api
npm install            # también genera el cliente de Prisma
npm run db:migrate     # crea las tablas en la base de datos
npm run start:dev
```

**3. Front** (http://localhost:3001), en otra terminal

```bash
cd web
npm install
npm run dev
```

### Alternativa: la API en Docker

En lugar del paso 2, la API puede correr en un contenedor. Aplica las migraciones al arrancar y usa `/health` como healthcheck (HU-E2):

```bash
docker compose --profile app up -d --build
docker compose ps          # "db" y "api" deben aparecer como (healthy)
```

No se puede usar a la vez que `npm run start:dev`: las dos usan el puerto 3000. El Front se levanta igual que en el paso 3.

### Estado del sistema

`GET http://localhost:3000/health` es público y responde `{ "status": "ok", "api": "ok", "database": "ok" }`, o 503 si la base de datos no responde.

## Carga inicial

Al arrancar, la API crea los usuarios `admin` y `manager` si no existen. La carga de `data/productos.csv` la hace el admin con `POST /load`, que exige su token (en el body, como toda escritura):

```bash
TOKEN=$(curl -s -X POST -H 'Content-Type: application/json' -d '{"username":"admin@prueba.local","password":"Admin123!"}' http://localhost:3000/auth/login | sed -E 's/.*"accessToken":"([^"]+)".*/\1/')
curl -X POST -H 'Content-Type: application/json' -d "{\"token\":\"$TOKEN\"}" http://localhost:3000/load
```

En PowerShell:

```powershell
$token = (Invoke-RestMethod -Method Post -Uri http://localhost:3000/auth/login -ContentType 'application/json' -Body '{"username":"admin@prueba.local","password":"Admin123!"}').accessToken
Invoke-RestMethod -Method Post -Uri http://localhost:3000/load -ContentType 'application/json' -Body (@{ token = $token } | ConvertTo-Json)
```

Responde un resumen en JSON con las categorías, subcategorías y productos cargados, y con cada fila rechazada, duplicada o cargada con advertencias. Con el CSV entregado: 120 filas → 110 productos, 1 fila duplicada y 9 rechazadas.

- Se puede repetir: no duplica nada, y los productos vuelven a quedar como en el CSV.
- Todas las filas, también las rechazadas, quedan en la tabla `import_rows` con su motivo.
- Detalle y reglas: [docs/implementacion/carga-inicial.md](docs/implementacion/carga-inicial.md).

## Credenciales y login

Abre http://localhost:3001 e inicia sesión con uno de estos usuarios, que la API crea al arrancar:

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar |

Ejemplo de login y de una consulta con el token:

```bash
curl -X POST -H 'Content-Type: application/json' -d '{"username":"admin@prueba.local","password":"Admin123!"}' http://localhost:3000/auth/login
# → { "accessToken": "eyJ…" }   (válido 8 horas)

curl -H 'Authorization: Bearer <accessToken>' http://localhost:3000/categories
```

En las consultas (GET) el token va en `Authorization: Bearer`; al crear, editar y eliminar, en el campo `token` del body. El login admite 10 intentos por minuto desde la misma IP (después responde 429). Detalle: [docs/implementacion/autenticacion.md](docs/implementacion/autenticacion.md).

## API

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| POST | `/auth/login` | público | `{ username, password }` → `{ accessToken }` |
| POST | `/load` | admin | Carga del CSV |
| GET | `/health` | público | Estado de la API y de la base de datos |
| GET | `/categories` | admin, manager | Categorías |
| GET | `/categories/:categoryCode/subcategories` | admin, manager | Subcategorías de una categoría |
| GET | `/products` | admin, manager | Todos los productos |
| GET | `/products/:id` | admin, manager | Detalle de un producto |
| POST | `/products` | admin | Crea un producto |
| PATCH | `/products/:id` | admin | Edita un producto |
| DELETE | `/products/:id` | admin | Elimina un producto |

- Se elimina con `DELETE` y no con el `GET /products/:id/delete` del PDF, para que un GET nunca borre datos ([0023](docs/decisiones/0023-eliminar-con-delete.md)).
- La auditoría (`dateAdded`, `addedBy`, `updatedDate`, `modifiedBy`) la fija la API con el usuario del token ([0025](docs/decisiones/0025-auditoria-la-fija-la-api.md)).
- Los errores inesperados (500) responden un mensaje con un `errorId`; el detalle técnico queda en el log de la API con ese mismo id ([0034](docs/decisiones/0034-errores-sin-detalle-y-cors-del-front.md)).
- La API solo acepta peticiones del navegador desde el origen del Front (`CORS_ORIGIN`).
- Respuestas, validaciones y códigos de error: [decisión 0028](docs/decisiones/0028-contrato-de-la-api-de-productos.md).

## Pruebas

```bash
cd api
npm test        # 34 pruebas unitarias, sin base de datos
```

Cubren lo que pide HU-E1:

- **Campos obligatorios y UPC de 12 dígitos:** `products.schemas.spec.ts`.
- **UPC único (409), subcategoría de su categoría y 404:** `products.service.spec.ts`.
- **Login (token con rol, 8 h, mensaje genérico):** `auth.service.spec.ts`.
- **Tokens (401):** `auth.guard.spec.ts`.
- **Permisos por rol (403):** `roles.guard.spec.ts`.

Usan Vitest y no Jest ([0007](docs/decisiones/0007-plantillas-api-y-front.md)); la sintaxis es la misma (`describe`, `it`, `expect`).

## Soporte

Para que soporte asigne una contraseña nueva (las contraseñas se guardan como hash y no se pueden leer):

```bash
cd api
npm run user:reset-password -- manager@prueba.local   # pide la contraseña nueva
```

### Utilidades de la base de datos

- Probar la conexión: `docker exec -it prueba-upc-db psql -U prueba -d productos_upc -c "select 1"`
- Cadena de conexión: `postgresql://prueba:prueba123@localhost:5432/productos_upc`
- Adminer (cliente web opcional): `docker compose --profile tools up -d` y abrir http://localhost:8080 con el sistema PostgreSQL, el servidor `db`, el usuario `prueba`, la contraseña `prueba123` y la base `productos_upc`.
- Reiniciar desde cero (borra los datos): `docker compose down -v`. Después, repetir el paso 1, `npm run db:migrate`, reiniciar la API (vuelve a crear los usuarios) y hacer la carga inicial.
- Dentro del contenedor, el CSV está en `/data/productos.csv` (solo lectura).

## Supuestos y decisiones

**Supuesto principal.** Las historias de usuario las redactó un Product Owner sin perfil técnico. Por eso, los requisitos del PDF que eran inseguros o contradictorios se trataron como errores de redacción y se corrigieron. En cada caso se mantuvo la intención de negocio. La única excepción es el `.env`: sigue versionado para que el proyecto levante sin configurar nada.

| Qué pedía el PDF | Qué se hizo | Por qué |
|---|---|---|
| Login `GET` con credenciales en la URL; el Front envía el secreto JWT; token sin expiración | `POST /auth/login`; secreto solo en la API; token de 8 h | Nadie puede fabricar tokens ni ver contraseñas en logs ([0032](docs/decisiones/0032-secreto-jwt-solo-en-la-api.md), [0033](docs/decisiones/0033-login-seguro.md)) |
| 401 que dice si el usuario existe | Mensaje genérico y 10 intentos por minuto | Evita descubrir usuarios y la fuerza bruta ([0033](docs/decisiones/0033-login-seguro.md)) |
| Contraseñas legibles desde la BD | Hash scrypt y comando de reseteo para soporte | Una fuga de la BD no expone contraseñas ([0013](docs/decisiones/0013-contrasenas-con-hash.md)) |
| UPC guardado como número | Texto de 12 dígitos con `CHECK` | Un número pierde el cero inicial (`010433218194`) ([0012](docs/decisiones/0012-upc-como-texto.md)) |
| Cargar "todas las filas tal como vienen" | Todas quedan en `import_rows` con su estado; al catálogo solo pasan las válidas (110 de 120) | Cumple "no perder ningún registro" sin romper las reglas de negocio ([0014](docs/decisiones/0014-tabla-de-importacion.md), [0018](docs/decisiones/0018-validacion-de-filas-del-csv.md)) |
| `POST /load` sin token | Solo admin; los usuarios se crean al arrancar la API | Nadie más puede pisar el catálogo ([0035](docs/decisiones/0035-carga-solo-admin-y-usuarios-al-arrancar.md)) |
| Eliminar con `GET /products/:id/delete` | `DELETE /products/:id` | Un GET no debe borrar datos ([0023](docs/decisiones/0023-eliminar-con-delete.md)) |
| El formulario envía la auditoría | La fija la API con el usuario del token | La auditoría no se puede falsificar ([0025](docs/decisiones/0025-auditoria-la-fija-la-api.md)) |
| Errores 500 con el detalle técnico; CORS abierto | `errorId` en la respuesta y detalle en el log; CORS solo para el Front | No expone información interna ([0034](docs/decisiones/0034-errores-sin-detalle-y-cors-del-front.md)) |
| `PUT / PATCH` para editar | `PATCH`, con los 3 campos obligatorios siempre | Admite datos opcionales futuros sin reenviar todo ([0028](docs/decisiones/0028-contrato-de-la-api-de-productos.md)) |
| Pruebas con Jest (HU-E1) | Vitest, la plantilla por defecto de NestJS 12 (ESM); su API es casi idéntica a la de Jest | ([0007](docs/decisiones/0007-plantillas-api-y-front.md)) |

Otros supuestos:

- Las fechas se muestran y se guardan en UTC ([0031](docs/decisiones/0031-fechas-en-utc-en-pantalla.md)).
- Al repetir la carga, el CSV sobrescribe los productos ([0017](docs/decisiones/0017-recarga-el-csv-sobrescribe.md)).
- La categoría de un producto se obtiene de su subcategoría ([0011](docs/decisiones/0011-modelo-de-datos.md)).

Riesgos que siguen abiertos y qué hacer antes de desplegar: [docs/seguridad.md](docs/seguridad.md). Todas las decisiones, con sus alternativas: [docs/decisiones](docs/decisiones/README.md).

## Documentación

- [Arquitectura](docs/arquitectura.md): estructura, módulos y responsabilidades.
- [Seguridad](docs/seguridad.md): qué está protegido, qué queda pendiente y qué hacer antes de desplegar.
- [Implementación](docs/implementacion/README.md): cómo funciona cada parte y dónde cambiarla.
- [Decisiones técnicas](docs/decisiones/README.md): por qué se eligió cada solución.
- [Uso de IA](ia/README.md): herramientas, prompts, planes y criterio aplicado.
- [AGENTS.md](AGENTS.md): principios y reglas de trabajo, para personas y agentes de IA.
