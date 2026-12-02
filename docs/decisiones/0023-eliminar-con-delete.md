# 0023 · Eliminar con `DELETE /products/:id`

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 3 (se implementa en el hito 4) · **Riesgo del plan:** R7

## Contexto

La tabla de endpoints del PDF (§9) lista `GET /products/:id/delete`, "usado desde un enlace de la tabla". Pero un GET no debe modificar datos, y no puede llevar body desde el navegador, donde el PDF pide el token para eliminar.

## Decisión

Se elimina con **`DELETE /products/:id`**, con el token en el body. **No** se expone `GET /products/:id/delete`.

## Alternativas

- **Mantener también el GET del PDF:** cumpliría la tabla, pero conservaría un GET que borra datos.

## Consecuencias

- Precargas del navegador, rastreadores o un enlace malicioso no pueden borrar productos.
- Si el evaluador prueba la ruta GET del PDF, recibe 404. Es una desviación consciente que hay que defender.
- En el Front, eliminar es un botón con confirmación, no un enlace.
