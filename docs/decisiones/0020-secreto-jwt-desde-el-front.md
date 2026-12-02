# 0020 · El secreto JWT lo envía el Front en cada request

- **Estado:** Reemplazada por [0032](0032-secreto-jwt-solo-en-la-api.md)
- **Fecha:** 2026-12-01 · **Hito:** 3 · **Riesgo del plan:** R2

> **Riesgo de seguridad conocido y aceptado.** El equipo sabe que este diseño es inseguro y lo implementa porque así lo exigen las instrucciones de la prueba. **Antes de cualquier despliegue real debe corregirse de forma obligatoria**, como se indica en las consecuencias.

## Contexto

El PDF (§7, HU-03 #1) pide que el Front envíe el `JWT_SECRET` en el header `X-Jwt-Secret` en cada request, incluido el login, y que la API firme y valide los tokens con el secreto que recibe. El secreto vive en la configuración del Front (`NEXT_PUBLIC_JWT_SECRET`).

## Decisión

Se implementa **tal cual**: la API firma el token del login y valida cada token con el secreto que llega en `X-Jwt-Secret`. Si el header falta, la petición se rechaza.

## Alternativas

- **Secreto solo en la API** (era la recomendación de la IA): la API firma y valida con su propio secreto y el header no decide nada. Nadie podría fabricar tokens.
- **Exigir que el header coincida con el secreto de la API:** cumple en apariencia, pero el secreto seguiría visible en el código del navegador.

## Consecuencias

- **No hay autenticación real:** cualquiera puede firmar un token con `role: admin` usando un secreto inventado y enviarlo junto con ese mismo secreto en `X-Jwt-Secret`. Además, el secreto del Front queda visible en el navegador.
- **Corrección obligatoria antes de desplegar:** la API debe firmar y validar solo con un secreto propio, leído de una variable de entorno del servidor y nunca expuesto al Front ni versionado. El cambio está en un único lugar: el guard de autenticación y el login (`api/src/auth/`).
