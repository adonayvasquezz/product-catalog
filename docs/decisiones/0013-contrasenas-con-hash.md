# 0013 · Contraseñas con hash y comando de reseteo

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 1 · **Riesgo del plan:** R4

## Contexto

El PDF (§7) pide que la contraseña "debe poder leerse desde la base de datos" para que soporte la consulte cuando un usuario la olvide.

## Decisión

- Las contraseñas se guardan como **hash con scrypt** (incluido en Node, sin dependencias), con una sal aleatoria por usuario.
- Para los olvidos, soporte tendrá un **comando que asigna una contraseña nueva** a un usuario.

## Alternativas

- **Cifrado reversible (AES con clave en `.env`):** cumpliría "consultar la contraseña", pero si se filtra la clave se exponen todas, y las contraseñas no deberían ser recuperables.
- **Texto plano, como pide el PDF:** cualquiera con acceso a la BD o a un respaldo vería todas las contraseñas, que la gente suele reutilizar en otros servicios.

## Consecuencias

- Una fuga de la base de datos no expone contraseñas.
- Soporte no puede leer una contraseña; la reemplaza. Es una desviación consciente del PDF que hay que defender.
