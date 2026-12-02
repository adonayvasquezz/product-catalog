# 0033 · Login por POST, mensaje genérico y límite de intentos

- **Estado:** Aceptada (reemplaza a [0021](0021-mensajes-de-login-especificos.md) y a la parte R1 de [0024](0024-cumplir-login-get-sin-expiracion-y-cors.md))
- **Fecha:** 2026-12-01 · **Riesgos del plan:** R1, R5

## Contexto

Con el mismo criterio de [0032](0032-secreto-jwt-solo-en-la-api.md), se corrigen dos requisitos del login:

- Las credenciales viajaban en la URL (`GET /auth/login?username=…&password=…`) y quedaban en los logs de servidores y proxies (R1).
- El 401 decía si el usuario no existía o si la contraseña era incorrecta, lo que permitía descubrir qué correos están registrados. Además, no había límite de intentos (R5).

## Decisión

- **`POST /auth/login`** con `{ "username", "password" }` en el body. Responde `{ accessToken }`, igual que antes.
- Un único mensaje: **"Usuario o contraseña incorrectos"**. Si el usuario no existe, se verifica igual un hash de relleno, para que la demora no lo delate.
- **Límite de 10 intentos por minuto por IP** con `@nestjs/throttler` (oficial de Nest), solo en el login. Al superarlo, 429 con un mensaje claro.

## Alternativas

- **Bloquear la cuenta tras N intentos fallidos:** más estricto, pero permite que un atacante bloquee a usuarios legítimos y requiere guardar estado en la BD.

## Consecuencias

- Se aparta de PDF §7 / §9 (`GET`) y de HU-03 #2 (mensajes específicos).
- El usuario no sabe cuál de los dos datos está mal: es lo esperado.
- Al probar la API a mano, más de 10 logins por minuto desde la misma IP responden 429 durante un minuto.
