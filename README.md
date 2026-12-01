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
