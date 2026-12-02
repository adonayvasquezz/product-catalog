# 0022 · Dónde va el token según el método

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 3 · **Riesgo del plan:** R6

## Contexto

El PDF (§7, HU-02 #9) pide el token en el header `Authorization: Bearer` en las consultas (GET), y en el campo `token` del body al crear, editar y eliminar. Con eliminar por `DELETE` ([0023](0023-eliminar-con-delete.md)), la regla ya no tiene contradicciones: `DELETE` admite body.

## Decisión

Regla **estricta por método**, aplicada en un único guard:

| Método | Dónde va el token |
|---|---|
| GET | `Authorization: Bearer <token>` |
| POST, PUT, PATCH, DELETE | Campo `token` del body |

Después de leerlo, el guard quita `token` del body: no es un campo del producto.

## Alternativas

- **Aceptar el token en el header o en el body en cualquier método:** más tolerante, pero dos formas válidas para lo mismo y se aparta del PDF.

## Consecuencias

- Un cliente que envíe el token en el lugar equivocado recibe 401, con un mensaje que dice dónde se esperaba.
