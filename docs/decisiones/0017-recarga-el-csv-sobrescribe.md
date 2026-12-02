# 0017 · Al repetir la carga, el CSV sobrescribe los productos

- **Estado:** Aceptada; los usuarios iniciales ahora se crean al arrancar la API ([0035](0035-carga-solo-admin-y-usuarios-al-arrancar.md))
- **Fecha:** 2026-12-01 · **Hito:** 2

## Contexto

El PDF exige que la carga "puede ejecutarse más de una vez sin duplicar información" (§6, HU-01 #5), pero no dice si una segunda carga debe actualizar los productos que ya existen.

## Decisión

- **Productos:** se identifican por UPC. Si ya existe, se actualiza con los datos del CSV; si no, se crea.
- **Categorías y subcategorías:** se crean las que falten (no se editan desde la app).
- **Usuarios iniciales:** se crean solo si no existen. No están en el CSV, y así una contraseña cambiada por soporte no vuelve a la inicial.
- **`import_rows`:** se reemplaza entera; refleja la última carga.
- Todo ocurre en una sola transacción: si algo falla, no queda una carga a medias.

## Alternativas

- **Respetar la BD (solo insertar lo que falta)** (era la recomendación de la IA): nunca pisaría ediciones hechas desde la app.

## Consecuencias

- Tras cada carga, los productos del CSV vuelven a coincidir con el archivo, "fuente oficial del negocio" (§6).
- Una carga posterior **pisa las ediciones** hechas desde la app sobre esos productos, y un producto eliminado desde la app reaparece.
