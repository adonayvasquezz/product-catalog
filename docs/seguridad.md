# Seguridad

Qué está protegido, qué queda pendiente y qué hacer antes de desplegar. Las historias de usuario las redactó un Product Owner sin perfil técnico, así que los requisitos inseguros del PDF se trataron como errores y se corrigieron ([plan, R1–R15](../ia/planes/plan-por-hitos.md#requisitos-del-pdf-que-chocan-con-buenas-prácticas)).

## Protegido

| Riesgo | Cómo se resolvió | Decisión |
|---|---|---|
| Fabricar tokens: el PDF hacía que el Front enviara el secreto JWT | El secreto solo lo conoce la API (64 caracteres; la API no arranca con menos de 32) | [0032](decisiones/0032-secreto-jwt-solo-en-la-api.md) |
| Token válido para siempre | Expira a las 8 horas | [0032](decisiones/0032-secreto-jwt-solo-en-la-api.md) |
| Credenciales en la URL | `POST /auth/login` con el body | [0033](decisiones/0033-login-seguro.md) |
| Descubrir usuarios y probar contraseñas por fuerza bruta | Mensaje genérico, mismo tiempo de respuesta, 10 intentos por minuto por IP | [0033](decisiones/0033-login-seguro.md) |
| Contraseñas legibles en la BD | Hash scrypt con sal; soporte las reemplaza con un comando | [0013](decisiones/0013-contrasenas-con-hash.md) |
| Rutas abiertas por olvido | Guard global: abrir una ruta exige `@Public()` (hoy solo el login) | [0019](decisiones/0019-autenticacion-con-guards-propios.md) |
| Permisos solo en el Front | La API responde 403 con `@Roles('admin')` en cada escritura | [0019](decisiones/0019-autenticacion-con-guards-propios.md) |
| Relanzar la carga sin permiso | `POST /load` solo para admin | [0035](decisiones/0035-carga-solo-admin-y-usuarios-al-arrancar.md) |
| Borrar con un GET (precargas, rastreadores, enlaces) | `DELETE /products/:id` | [0023](decisiones/0023-eliminar-con-delete.md) |
| Auditoría falsificada desde el cliente | La fija la API con el usuario del token | [0025](decisiones/0025-auditoria-la-fija-la-api.md) |
| Campos extra que llegan a la BD | zod descarta los campos desconocidos | [0027](decisiones/0027-validacion-con-zod.md) |
| UPC duplicado por peticiones simultáneas | Índice único en la BD → 409 | [0028](decisiones/0028-contrato-de-la-api-de-productos.md) |
| Información interna en los errores | Los 500 solo devuelven un `errorId`; el detalle va al log | [0034](decisiones/0034-errores-sin-detalle-y-cors-del-front.md) |
| Llamadas desde otros sitios en el navegador | CORS solo para el origen del Front | [0034](decisiones/0034-errores-sin-detalle-y-cors-del-front.md) |
| Inyección SQL | Prisma con consultas parametrizadas; no hay SQL crudo con datos del usuario | — |
| XSS | React escapa el contenido; no se usa `dangerouslySetInnerHTML` | — |

## Pendiente (conocido)

| Riesgo | Severidad | Por qué sigue | Cómo se corrige |
|---|---|---|---|
| `.env` versionado con `JWT_SECRET` y la contraseña de la BD | Media | El PDF pide versionarlo para que el evaluador no configure nada | Variables del entorno del servidor; `.env` fuera del repo |
| Token en `localStorage`: un XSS podría robarlo | Media | El PDF lo exige (HU-03 #4); la expiración de 8 h limita el daño | Cookie `httpOnly` con protección CSRF |
| El logout no invalida el token en la API | Baja | El token deja de servir al expirar | Lista de tokens revocados |
| Token en el body al crear, editar y eliminar (R6) | Baja | Lo pide el PDF; puede quedar en logs de peticiones | Usar siempre `Authorization: Bearer` |
| Sin headers de seguridad (CSP, `X-Frame-Options`…) | Baja | No se priorizó | `helmet` en la API y headers en `next.config.ts` |
| Sin política de contraseñas | Baja | Fuera del alcance | Largo mínimo y complejidad en el reseteo |
| PostgreSQL publica el puerto 5432 con `prueba123` | Baja (desarrollo) | Viene del `docker-compose.yml` entregado | No publicar el puerto; contraseña fuerte |
| ReDoS en `effect` (dependencia de la configuración de Prisma) | Baja | La corrección de npm implica bajar a Prisma 6 | Actualizar Prisma cuando salga el arreglo |

## Antes de desplegar

1. Definir `JWT_SECRET` (aleatorio, 32+ caracteres), `DATABASE_URL` y `CORS_ORIGIN` en el entorno del servidor, sin usar el `.env` del repo.
2. Mantener `ERROR_DETAILS` en `false`.
3. Servir la API y el Front detrás de HTTPS.
4. Cambiar las contraseñas de `admin` y `manager` con `npm run user:reset-password -- <email>`.
