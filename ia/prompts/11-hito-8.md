# 11 · Hito 8: extras

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5

## HU-E1 · Pruebas automatizadas

La IA escribió las pruebas mientras se instalaba la copia limpia del hito 7, porque tocaban archivos distintos (`*.spec.ts`).

| Archivo (`api/src/`) | Qué prueba |
|---|---|
| `products/products.schemas.spec.ts` | Campos obligatorios (falta o solo espacios), UPC de 12 dígitos (`10433218194`, `4.24E+11`, `32871O122691`), conserva el cero inicial, descarta campos desconocidos |
| `products/products.service.spec.ts` | Auditoría fijada por la API, UPC repetido → 409, subcategoría de otra categoría o inexistente → 400, editar o eliminar inexistente → 404 |
| `auth/auth.service.spec.ts` | Token HS256 con el rol y 8 h de duración, correo normalizado, mismo 401 para usuario inexistente y contraseña incorrecta |
| `auth/auth.guard.spec.ts` | Ruta pública, GET sin token → 401, token en el header en GET y en el body al escribir, token en el lugar equivocado → 401, token firmado con otro secreto → 401 |
| `auth/roles.guard.spec.ts` | El admin escribe; el manager consulta; si el manager escribe → 403 |

- Las pruebas instancian los servicios y guards directamente, con dobles de Prisma: corren en segundos y sin base de datos.
- **Error de la IA corregido:** en `auth.guard.spec.ts`, el contexto de prueba copiaba el request y el guard dejaba el usuario en la copia. Se corrigió para usar el mismo objeto.
- Resultado: 7 archivos, **34 pruebas, todas pasan**. Tipos y linter sin errores.
- Usan Vitest en lugar del Jest que pide el PDF (decisión 0007); se justifica en el README.

## HU-E2 · Monitoreo de salud

> Sí, sigue con HU-E2

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| Cómo implementar `/health` | Endpoint propio con `SELECT 1` | Endpoint propio |
| Cómo meter la API en docker-compose | Servicio con perfil opcional `app` | Perfil opcional |

- `api/src/health/`: `GET /health`, público. Responde 200 `{ status, api, database, timestamp }`, o 503 si la BD no responde.
- `api/Dockerfile`: Node 22 Alpine con OpenSSL (Prisma lo necesita). El `postinstall` genera el cliente; al arrancar aplica las migraciones y luego levanta la API.
- Servicio `api` en `docker-compose.yml` con `profiles: ["app"]`. Toma las variables del mismo `.env` y cambia `DATABASE_URL` al host `db`; monta `data/` para la carga y usa `/health` como healthcheck.
- **Verificación con Docker:** la imagen se construyó sin errores. Con `docker compose --profile app up -d`, `db` y `api` quedaron *healthy*, y el contenedor revisó las migraciones al arrancar.
  - `/health` → 200; `POST /load` con el token del admin leyó el CSV montado (120 filas → 110 cargadas); `GET /products` → 110.
  - Con la BD detenida, `/health` → 503 `"database":"error"`; al volver la BD → 200.
  - Al terminar se quitó el contenedor de la API y se volvió a levantar la API de desarrollo.
- **Error de la IA detectado y corregido:** al actualizar el índice de decisiones, un reemplazo con un script que había fallado sin avisar había alterado las filas 0001 a 0005, y ese cambio ya estaba en un commit. La IA lo notó al revisar el índice completo y restauró el texto original.
