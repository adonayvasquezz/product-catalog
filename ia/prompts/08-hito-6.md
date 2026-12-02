# 08 · Hito 6: Front, gestión de productos

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** listado, detalle, crear, editar y eliminar en `web/src/app/products/`; `ProductForm`, `DeleteProductButton` y `AdminOnly`

## Prompt

> Seguir al hito 6

Las decisiones de este hito se tomaron en el hito 5 ([0029 a 0031](../../docs/decisiones/README.md)), así que la IA implementó directamente.

## Ajustes de la IA durante la implementación

- **Subcategorías:** el select muestra solo las de la categoría elegida, aunque todavía no haya llegado la respuesta de la nueva categoría. Evita mostrar por un instante las de la categoría anterior.
- **Mensajes de confirmación:** llegan al listado como `?mensaje=creado|actualizado|eliminado`; la página envuelve `useSearchParams` en `<Suspense>`, como pide la documentación de Next 16.
- **`DeleteProductButton`:** un único componente de eliminación, compartido por el listado y el detalle.
- **`AdminOnly`:** además de ocultar botones, bloquea `/products/new` y `/products/[id]/edit` al manager que escriba la URL a mano. La API responde 403 igual.
- **Auditoría en el formulario:** en la edición se muestra como información, sin campos editables ([0025](../../docs/decisiones/0025-auditoria-la-fija-la-api.md)).

## Verificación (en el navegador del panel)

Como **admin**:

- La tabla muestra los 110 productos con UpcDescription, UpcCode, Categoría, SubCategoría y las fechas de alta y de modificación en UTC (HU-02 #1).
- Formulario vacío: "Es obligatorio" en UpcCode, Categoría y SubCategoría (HU-02 #4). La subcategoría está deshabilitada hasta elegir una categoría.
- Con BEB solo se ofrecen BEB-AGU, BEB-ENE, BEB-GAS y BEB-JUG; al cambiar a LAC, la subcategoría elegida se limpia y aparecen las de LAC (HU-02 #6, HU-E3).
- UPC existente: "Ya existe un producto con este UpcCode", sin enviar a la API (HU-02 #5).
- Crear: vuelve al listado con "Producto creado." y el producto nuevo (HU-02 #7).
- Editar: "Producto actualizado."; la fecha de modificación cambia y la de alta no.
- Detalle con toda la información (HU-02 #2). Un id inexistente muestra "El producto 449 no existe" (HU-02 #3).
- Eliminar desde el detalle y desde la tabla: pide confirmación, cancelar no hace nada, confirmar lo quita del listado con "Producto eliminado." (HU-02 #8).

Como **manager**: la tabla no tiene "Nuevo producto", "Editar" ni "Eliminar"; el detalle no tiene botones de edición; `/products/new` muestra "Esta acción solo está disponible para el rol admin" (HU-04 #1-3).

Tipos y linter sin errores; la consola sin advertencias de React.
