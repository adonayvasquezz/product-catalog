# 12 · Mejoras visuales del Front

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5

## Prompt

> Ahora quiero que hagas un poco más bonito el diseño de dentro del app, primero de la descripción del producto y la de la tabla, en la del diseño quiero que formatees la fecha solo al mostrarla para que se vea bien

## Qué hizo la IA

- **Fechas:** `web/src/lib/format.ts` las formatea solo para mostrarlas, con `Intl.DateTimeFormat` en español y en UTC: `15 ene 2026, 14:30 UTC` (`formatDate`), o el día y la hora por separado para la tabla (`formatDateParts`). Los datos siguen en UTC ISO 8601, como dice la decisión [0031](../../docs/decisiones/0031-fechas-en-utc-en-pantalla.md), cuyo texto se actualizó.
- **`ui.tsx`:** `Button` y `ButtonLink` ganaron tamaños (`md`, `sm`) y variantes discretas (`ghost`, `ghostDanger`); se agregó `Badge` para la categoría y la subcategoría. Las clases siguen concentradas en un solo archivo (decisión 0006).
- **Tabla:** título con el total de productos, descripción en negrita como enlace al detalle, UPC en fuente monoespaciada, etiquetas de color, fechas en dos líneas y acciones compactas alineadas a la derecha.
- **Detalle:** una ficha con la descripción como título, el UPC, las etiquetas y las acciones en el encabezado; debajo, la clasificación y la auditoría (fecha y usuario de alta y de la última modificación).
- **Formulario:** la información de auditoría usa el mismo formato de fecha.

## Verificación

Tipos y linter sin errores. En el navegador, como admin, la tabla y el detalle se ven con el nuevo formato (`26 nov 2025` / `17:03 UTC`), sin errores en la consola.

## Segunda ronda

> ¿Por qué no se ve el ID de los productos en la tabla? Haz el botón "ver" como botón outline con padding horizontal. También dime qué tanto tiempo tomaría hacer un buscador por nombre de producto, y hacer las columnas con sorting

- La IA explicó que el Id no estaba porque HU-02 #1 no lo incluye entre las columnas. A pedido del usuario se agregó como primera columna.
- "Ver" pasó a la variante `outline` de `ui.tsx`, con más espacio horizontal.
- Estimación: buscador ~10 min, ordenamiento ~15 min más. Con ~30 min para la entrega, la IA recomendó solo el buscador, y el usuario lo aceptó. El ordenamiento quedó fuera.
- Buscador: filtra en el navegador el listado ya cargado, por descripción o UPC, sin distinguir mayúsculas ni tildes; muestra "Mostrando N de M" y un mensaje cuando no hay coincidencias.
- Verificado en el navegador: "jabon" → "Jabón en Barra Lavandería 350g"; "7781" → 2 productos por UPC; "zzz" → mensaje sin coincidencias. Tipos y linter sin errores.

## Tercera ronda

> Haz el sorting, tenemos tiempo

- El filtro y el orden pasaron a `web/src/lib/product-list.ts` (funciones puras: `filterProducts`, `sortProducts`, `nextSort`), para que `page.tsx` no crezca de más.
- Cada encabezado ordena al hacer clic: el primer clic es ascendente y el segundo invierte el orden. Una flecha marca la columna activa, y `aria-sort` la anuncia a los lectores de pantalla. Los textos se comparan en español sin distinguir mayúsculas; los productos sin descripción van al final.
- Verificado en el navegador: por Id (inicial), por descripción ascendente ("Agua…") y descendente ("Yogurt…"), y por fecha de alta (la más antigua, 17 ene 2025). Tipos y linter sin errores.
- **Corrección pedida por el usuario:** "solo te faltó agregar el clickeable hover en las columnas". Tailwind 4 deja los `<button>` con el cursor normal; se agregó `cursor-pointer` y un fondo al pasar el mouse en los encabezados, y `cursor-pointer` en los botones base de `ui.tsx` (afectaba a toda la app).
