# 0025 · La auditoría del producto la fija la API

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 4 · **Riesgo del plan:** R8

## Contexto

HU-02 #7 pide que el formulario envíe `DateAdded`, `AddedBy`, `UpdatedDate` y `ModifiedBy` para que queden registrados "tal como el usuario los ve en pantalla".

## Decisión

La API fija la auditoría y **ignora** esos campos si llegan en el body:

| Acción | `dateAdded` | `addedBy` | `updatedDate` | `modifiedBy` |
|---|---|---|---|---|
| Crear | ahora (UTC) | usuario del token | ahora (UTC) | usuario del token |
| Editar | no cambia | no cambia | ahora (UTC) | usuario del token |

## Alternativas

- **Guardar lo que envía el formulario, como el PDF:** cumpliría HU-02 #7, pero cualquiera podría registrar otra fecha u otro usuario.
- **Usar el body si viene y, si no, los valores de la API:** el mismo riesgo, con dos caminos para el mismo dato.

## Consecuencias

- La auditoría refleja quién hizo el cambio y cuándo. El Front puede mostrar los valores, pero no los decide.
- Es una desviación de HU-02 #7. Con el riesgo R2 vigente ([0020](0020-secreto-jwt-desde-el-front.md)), un token fabricado podría usar otro correo; al corregir R2, la auditoría queda confiable.
