# 0026 · Detalle de los errores inesperados según el `.env`

- **Estado:** Aceptada, actualizada por [0034](0034-errores-sin-detalle-y-cors-del-front.md): el `.env` trae ahora `ERROR_DETAILS=false`
- **Fecha:** 2026-12-01 · **Hito:** 4 · **Riesgo del plan:** R9

## Contexto

HU-02 #10 pide que, ante un error inesperado, la respuesta incluya "el mensaje técnico completo del error (incluido el detalle) para que soporte lo identifique rápido". Exponer ese detalle a cualquier cliente revela SQL, rutas internas y versiones.

## Decisión

Un filtro global de errores ([`all-exceptions.filter.ts`](../../api/src/common/all-exceptions.filter.ts)):

- **Errores esperados** (400, 401, 403, 404, 409): se responden tal cual, con el formato de Nest `{ statusCode, error, message }`.
- **Errores inesperados** (500): siempre se registran completos en el log con un `errorId`. La respuesta lleva un mensaje y ese `errorId`, y **solo si `ERROR_DETAILS=true`** también el detalle técnico (`name`, `message`, `stack`).
- El `.env` de la prueba trae `ERROR_DETAILS=true`, para cumplir HU-02 #10.

## Alternativas

- **Solo mensaje e id, nunca el detalle:** más seguro, pero incumple HU-02 #10.
- **Siempre el detalle:** cumple al pie de la letra, pero también en producción.

## Consecuencias

- Se cumple HU-02 #10 con el `.env` entregado, y es la práctica habitual: detalle en desarrollo, mensaje genérico en producción.
- **Al desplegar hay que poner `ERROR_DETAILS=false`** (o no definirla).
- Con el `errorId`, soporte encuentra el error completo en el log aunque el detalle esté apagado.
