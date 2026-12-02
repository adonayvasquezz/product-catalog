# Autenticación y roles

Cómo funcionan el login, los tokens y los permisos, y dónde cambiarlos. Por qué está así: decisiones [0019](../decisiones/0019-autenticacion-con-guards-propios.md) a [0024](../decisiones/0024-cumplir-login-get-sin-expiracion-y-cors.md).

> **Riesgo aceptado (R2, [0020](../decisiones/0020-secreto-jwt-desde-el-front.md)):** la API firma y valida los tokens con el secreto que envía el cliente en `X-Jwt-Secret`, como exige el PDF. Cualquiera puede fabricar un token válido. Debe corregirse antes de cualquier despliegue (ver [Corregir R2](#corregir-r2-antes-de-desplegar)).

## Flujo

```text
GET /auth/login?username=…&password=…   + X-Jwt-Secret
  └─ AuthService.login()  busca el usuario, verifica la contraseña (scrypt)
                          y firma { sub, email, role } con HS256, sin expiración → { accessToken }

Cualquier otra ruta
  ├─ AuthGuard (global)   ¿@Public()? pasa. Si no: lee el token (header en GET, body en escrituras),
  │                       lo valida con X-Jwt-Secret y deja el usuario en request.user → si falla, 401
  └─ RolesGuard (global)  ¿@Roles(...)? exige uno de esos roles → si no, 403
```

## Piezas

| Archivo (`api/src/`) | Qué hace |
|---|---|
| `auth/auth.controller.ts` | `GET /auth/login`. Responde 400 si falta un dato. |
| `auth/auth.service.ts` | Login (mensajes 401 específicos) y `resetPassword()` para soporte. |
| `auth/auth.guard.ts` | Guard global del token: dónde se lee y cómo se valida. |
| `auth/roles.guard.ts` | Guard global del rol. |
| `auth/auth.decorators.ts` | `@Public()` y `@Roles(...)`. |
| `auth/password.ts` | Hash y verificación con scrypt. |
| `cli/reset-password.ts` | Comando de soporte para asignar una contraseña nueva. |

## Dónde va el token

| Método | Token | Además |
|---|---|---|
| GET | `Authorization: Bearer <token>` | `X-Jwt-Secret` |
| POST, PUT, PATCH, DELETE | Campo `token` del body (el guard lo quita del body después de leerlo) | `X-Jwt-Secret` |

## Respuestas de error

| Caso | Código |
|---|---|
| Login sin `username`, `password` o `X-Jwt-Secret` | 400 |
| Login con un usuario que no existe, o con una contraseña incorrecta (mensajes distintos) | 401 |
| Ruta protegida sin token, sin `X-Jwt-Secret` o con un token inválido | 401 |
| Usuario sin el rol que pide `@Roles(...)` | 403 |

## Cambios frecuentes

- **Abrir una ruta sin token:** agregar `@Public()` al método o al controlador.
- **Limitar una ruta al admin:** agregar `@Roles('admin')`. Todo endpoint que crea, edita o elimina debe llevarlo.
- **Cambiar dónde se lee el token:** `readToken()` en `auth.guard.ts`.
- **Restablecer una contraseña (soporte):** en `api/`, `npm run user:reset-password -- <email>`. Pide la contraseña nueva por consola.

## Corregir R2 antes de desplegar

1. Agregar a `api/src/config.ts` un `jwtSecret` leído de una variable de entorno del servidor, nunca expuesta al Front.
2. En `auth.service.ts` (`signAsync`) y `auth.guard.ts` (`verifyAsync`), usar `config.jwtSecret` en lugar del secreto del request.
3. Dejar de leer `X-Jwt-Secret` y quitarlo del Front.
