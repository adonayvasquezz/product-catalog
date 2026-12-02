# 0019 · Autenticación con `@nestjs/jwt` y guards propios

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 3

## Contexto

El PDF (§7) define reglas poco comunes: el secreto llega en cada request ([0020](0020-secreto-jwt-desde-el-front.md)), el token va en distintos lugares según el método ([0022](0022-token-segun-el-metodo.md)) y el manager solo puede consultar. Nest 12 ofrece el paquete oficial `@nestjs/authentication` (0.1.8, de hace dos meses).

## Decisión

- `@nestjs/jwt` firma y verifica tokens **HS256**, sin expiración ([0024](0024-cumplir-login-get-sin-expiracion-y-cors.md)), con `{ sub, email, role }`.
- Un **guard global de autenticación**: todas las rutas exigen token salvo las marcadas con `@Public()` (el login y `POST /load`). Responde 401.
- Un **guard global de rol**: los endpoints de escritura llevan `@Roles('admin')`. Responde 403. Se ve en cada endpoint quién puede usarlo, y no depende del método HTTP.

## Alternativas

- **`@nestjs/authentication`:** oficial y seguro por defecto, pero muy nuevo, y para el secreto y el token en el body igual habría que escribir un proveedor propio.
- **Regla de rol por método HTTP** ("el manager solo hace GET"): literal, pero un GET que modifica datos quedaría abierto al manager.

## Consecuencias

- Una ruta nueva queda protegida por defecto; abrirla exige escribir `@Public()`.
- Un endpoint nuevo de escritura necesita `@Roles('admin')`; si se olvida, el manager podría usarlo.
