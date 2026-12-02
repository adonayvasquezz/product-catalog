# Autenticación y roles

Cómo funcionan el login, los tokens y los permisos, y dónde cambiarlos. Por qué está así: decisiones [0019](../decisiones/0019-autenticacion-con-guards-propios.md), [0022](../decisiones/0022-token-segun-el-metodo.md) y [0032](../decisiones/0032-secreto-jwt-solo-en-la-api.md) a [0035](../decisiones/0035-carga-solo-admin-y-usuarios-al-arrancar.md).

## Flujo

```text
Arranque de la API
  └─ InitialUsers        crea admin y manager si faltan (contraseña con hash scrypt)

POST /auth/login  { username, password }
  ├─ ThrottlerGuard      más de 10 intentos por minuto desde la misma IP → 429
  └─ AuthService.login() verifica la contraseña (también con un hash de relleno si el usuario no existe)
                         → 401 "Usuario o contraseña incorrectos", o
                         → firma { sub, email, role } con HS256 y JWT_SECRET, válido 8 h → { accessToken }

Cualquier otra ruta
  ├─ AuthGuard (global)  lee el token (header en GET, body en escrituras) y lo valida con JWT_SECRET:
  │                      firma, HS256 y expiración → si falla, 401. Deja el usuario en request.user
  └─ RolesGuard (global) ¿@Roles(...)? exige uno de esos roles → si no, 403
```

El secreto **solo lo conoce la API**: el Front nunca lo ve ni lo envía.

## Piezas

| Archivo (`api/src/`) | Qué hace |
|---|---|
| `auth/auth.controller.ts` | `POST /auth/login`, con validación (400) y límite de intentos (429). |
| `auth/auth.service.ts` | Login con mensaje genérico y tiempo constante; `resetPassword()` para soporte. |
| `auth/auth.module.ts` | Secreto, algoritmo y duración del token; límite de intentos; registra los guards globales. |
| `auth/auth.guard.ts` | Guard global del token: dónde se lee y cómo se valida. |
| `auth/roles.guard.ts` | Guard global del rol. |
| `auth/auth.decorators.ts` | `@Public()`, `@Roles(...)` y `@CurrentUser()`. |
| `auth/initial-users.ts` | Usuarios iniciales, creados al arrancar si faltan. |
| `auth/password.ts` | Hash y verificación con scrypt. |
| `config.ts` | `jwtSecret` (mínimo 32 caracteres) y `jwtExpiresIn` (8 h). |
| `cli/reset-password.ts` | Comando de soporte para asignar una contraseña nueva. |

## Dónde va el token

| Método | Token |
|---|---|
| GET | `Authorization: Bearer <token>` |
| POST, PUT, PATCH, DELETE | Campo `token` del body (el guard lo quita del body después de leerlo) |

## Respuestas de error

| Caso | Código |
|---|---|
| Login sin `username` o `password` | 400 |
| Login con usuario inexistente o contraseña incorrecta (mismo mensaje) | 401 |
| Más de 10 intentos de login por minuto desde la misma IP | 429 |
| Ruta protegida sin token, con un token inválido o vencido | 401 |
| Usuario sin el rol que pide `@Roles(...)` | 403 |

## Cambios frecuentes

- **Abrir una ruta sin token:** agregar `@Public()`. Hoy solo el login es público.
- **Limitar una ruta al admin:** agregar `@Roles('admin')`. Todo endpoint que crea, edita o elimina debe llevarlo, también `POST /load`.
- **Cambiar la duración del token:** `jwtExpiresIn` en `api/src/config.ts`.
- **Cambiar el límite de intentos:** `ThrottlerModule.forRoot()` en `auth/auth.module.ts`.
- **Cambiar los usuarios iniciales:** `auth/initial-users.ts`.
- **Restablecer una contraseña (soporte):** en `api/`, `npm run user:reset-password -- <email>`. Pide la contraseña nueva por consola.
- **En un despliegue:** definir `JWT_SECRET` en el entorno del servidor (un valor aleatorio propio), no tomarlo del `.env` versionado.
