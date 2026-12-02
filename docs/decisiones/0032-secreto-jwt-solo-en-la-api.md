# 0032 · Secreto JWT solo en la API y tokens de 8 horas

- **Estado:** Aceptada (reemplaza a [0020](0020-secreto-jwt-desde-el-front.md) y a la parte R3 de [0024](0024-cumplir-login-get-sin-expiracion-y-cors.md))
- **Fecha:** 2026-12-01 · **Riesgos del plan:** R2, R3

## Contexto

Según el correo de la prueba, las historias de usuario las redactó un Product Owner sin perfil técnico. Por eso, los requisitos inseguros del PDF se tratan como **errores de redacción** y no como contrato. Dos de ellos afectan al token:

- El Front enviaba el secreto en `X-Jwt-Secret` y la API firmaba y validaba con él (R2): cualquiera podía fabricar un token de admin.
- El token no expiraba (R3): un token robado servía para siempre.

## Decisión

- La API firma y valida **solo con su `JWT_SECRET`**, un valor aleatorio de 64 caracteres (mínimo exigido: 32). Si el secreto es más corto, la API no arranca.
- El Front ya no envía `X-Jwt-Secret` y desaparece `NEXT_PUBLIC_JWT_SECRET`.
- El token dura **8 horas** (`exp`). Al vencer, la API responde 401 y el Front cierra la sesión solo.
- La verificación exige HS256 y comprueba la expiración.

## Alternativas

- **Mantener el header `X-Jwt-Secret` sin usarlo:** conservaría la forma del contrato, pero con un header inútil que confunde.
- **Token de 1 hora:** más seguro, pero obliga a iniciar sesión a menudo, justo lo que el PO quería evitar.
- **Sin expiración:** el deseo del PO, pero un token robado no se puede invalidar.

## Consecuencias

- Un token fabricado o firmado con otro secreto responde 401.
- Se aparta de PDF §7 y HU-03 #1 (header `X-Jwt-Secret`) y de "el token no expira", con esta justificación.
- El secreto está en el `.env` versionado solo para que el evaluador no configure nada. **En un despliegue debe venir del entorno del servidor.**
