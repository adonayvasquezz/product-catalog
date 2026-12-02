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

## Carga inicial

Con la API corriendo, carga `data/productos.csv` en la base de datos y crea los usuarios iniciales:

```bash
curl -X POST http://localhost:3000/load
```

En Windows PowerShell 5 se puede usar `Invoke-RestMethod -Method Post http://localhost:3000/load`.

Responde un resumen en JSON con las categorías, subcategorías y productos cargados, y con cada fila rechazada, duplicada o cargada con advertencias. Con el CSV entregado: 120 filas → 110 productos, 1 fila duplicada y 9 rechazadas.

- Se puede repetir: no duplica nada, y los productos vuelven a quedar como en el CSV.
- Todas las filas, también las rechazadas, quedan en la tabla `import_rows` con su motivo.
- Detalle y reglas: [docs/implementacion/carga-inicial.md](docs/implementacion/carga-inicial.md).

## Credenciales y login

Abre http://localhost:3001 e inicia sesión con uno de estos usuarios, que crea la carga inicial:

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar |

Ejemplo de login y de una consulta con el token (el secreto es `NEXT_PUBLIC_JWT_SECRET` del `.env`, el mismo que envía el Front):

```bash
curl -H 'X-Jwt-Secret: cambia-este-secreto' 'http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123!'
# → { "accessToken": "eyJ…" }

curl -H 'X-Jwt-Secret: cambia-este-secreto' -H 'Authorization: Bearer <accessToken>' http://localhost:3000/categories
```

En las consultas (GET) el token va en `Authorization: Bearer`; al crear, editar y eliminar, en el campo `token` del body. Todas las peticiones llevan `X-Jwt-Secret`. Detalle: [docs/implementacion/autenticacion.md](docs/implementacion/autenticacion.md).

> ⚠️ **Riesgo de seguridad conocido.** Como exige el PDF, la API firma y valida los tokens con el secreto que envía el Front en `X-Jwt-Secret`, así que cualquiera puede fabricar un token válido. Sé que es un riesgo de seguridad: lo implemento porque sigo las instrucciones de la prueba. **En un despliegue real debe corregirse de forma obligatoria** ([decisión 0020](docs/decisiones/0020-secreto-jwt-desde-el-front.md)).

## API

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/auth/login?username=…&password=…` | público | Devuelve `{ accessToken }` |
| POST | `/load` | público | Carga inicial del CSV |
| GET | `/categories` | admin, manager | Categorías |
| GET | `/categories/:categoryCode/subcategories` | admin, manager | Subcategorías de una categoría |
| GET | `/products` | admin, manager | Todos los productos |
| GET | `/products/:id` | admin, manager | Detalle de un producto |
| POST | `/products` | admin | Crea un producto |
| PATCH | `/products/:id` | admin | Edita un producto |
| DELETE | `/products/:id` | admin | Elimina un producto |

- Se elimina con `DELETE` y no con el `GET /products/:id/delete` del PDF, para que un GET nunca borre datos ([0023](docs/decisiones/0023-eliminar-con-delete.md)).
- La auditoría (`dateAdded`, `addedBy`, `updatedDate`, `modifiedBy`) la fija la API con el usuario del token ([0025](docs/decisiones/0025-auditoria-la-fija-la-api.md)).
- Los errores inesperados (500) incluyen el detalle técnico porque el `.env` trae `ERROR_DETAILS=true`, como pide HU-02 #10; al desplegar hay que ponerlo en `false` ([0026](docs/decisiones/0026-detalle-de-errores-segun-el-env.md)).
- Respuestas, validaciones y códigos de error: [decisión 0028](docs/decisiones/0028-contrato-de-la-api-de-productos.md).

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
- Reiniciar desde cero (borra los datos): `docker compose down -v`
- Dentro del contenedor, el CSV está en `/data/productos.csv` (solo lectura).

## Documentación

- [Arquitectura](docs/arquitectura.md): estructura, módulos y responsabilidades.
- [Implementación](docs/implementacion/README.md): cómo funciona cada parte y dónde cambiarla.
- [Decisiones técnicas](docs/decisiones/README.md): por qué se eligió cada solución.
- [Uso de IA](ia/README.md): herramientas, prompts, planes y criterio aplicado.
- [AGENTS.md](AGENTS.md): principios y reglas de trabajo, para personas y agentes de IA.
