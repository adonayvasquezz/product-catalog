# 0034 · Errores sin detalle técnico y CORS solo para el Front

- **Estado:** Aceptada (actualiza [0026](0026-detalle-de-errores-segun-el-env.md) y reemplaza la parte R14 de [0024](0024-cumplir-login-get-sin-expiracion-y-cors.md))
- **Fecha:** 2026-12-01 · **Riesgos del plan:** R9, R14

## Contexto

Con el mismo criterio de [0032](0032-secreto-jwt-solo-en-la-api.md):

- HU-02 #10 pedía devolver el mensaje técnico completo de los errores inesperados, lo que expone el stack, rutas del servidor y consultas (R9).
- El PDF pedía aceptar peticiones de cualquier origen (R14).

## Decisión

- **`ERROR_DETAILS=false`** en el `.env`: un 500 responde un mensaje y un `errorId`; el detalle completo queda en el log con ese `errorId`, para que soporte lo encuentre. El filtro de [0026](0026-detalle-de-errores-segun-el-env.md) no cambia: activarlo sigue siendo posible en desarrollo.
- **CORS solo para el origen del Front**, configurable con `CORS_ORIGIN` (por defecto `http://localhost:3001`).

## Alternativas

- **Mantener el detalle en la respuesta:** cumple HU-02 #10, pero expone información interna.
- **CORS abierto:** el riesgo era bajo (no hay cookies), pero no había motivo para permitirlo.

## Consecuencias

- Soporte identifica el error con el `errorId` del mensaje, buscándolo en el log de la API.
- Un navegador en otro origen no puede usar la API. Herramientas como curl o Postman no se ven afectadas: CORS es una regla del navegador.
