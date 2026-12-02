# 0024 · Login por GET, token sin expiración y CORS abierto

- **Estado:** Reemplazada por [0032](0032-secreto-jwt-solo-en-la-api.md) (R3), [0033](0033-login-seguro.md) (R1) y [0034](0034-errores-sin-detalle-y-cors-del-front.md) (R14)
- **Fecha:** 2026-12-01 · **Hito:** 3 · **Riesgos del plan:** R1, R3, R14

## Contexto

El PDF (§7) pide tres cosas que en un sistema real se harían distinto: el login con usuario y contraseña en la URL (`GET /auth/login?username=…&password=…`), un token que no expira y una API que acepte peticiones desde cualquier origen.

## Decisión

Se cumplen **tal cual**:

- **R1:** `GET /auth/login` con las credenciales en la URL. Mitigación: la API no registra las URLs de las peticiones en sus logs.
- **R3:** el token no lleva expiración. Se quitó `JWT_EXPIRES_IN=1h` del `.env` porque lo contradecía.
- **R14:** CORS abierto a cualquier origen.

## Alternativas

- Login por `POST` con las credenciales en el body, expiración larga del token, o CORS solo para el origen del Front. Las tres se apartan del PDF sin cambiar el comportamiento que se evalúa.

## Consecuencias

- Las contraseñas pueden quedar en el historial del navegador y en logs de proxies.
- Un token robado sirve para siempre: no hay forma de revocarlo salvo cambiar el secreto.
- El riesgo del CORS abierto es bajo, porque el token no viaja en cookies.
