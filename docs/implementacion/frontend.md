# Front (Next.js)

Cómo está armado el Front y dónde cambiarlo. Por qué está así: decisiones [0029](../decisiones/0029-arquitectura-del-front.md) a [0031](../decisiones/0031-fechas-en-utc-en-pantalla.md).

## Piezas

| Archivo (`web/src/`) | Qué hace |
|---|---|
| `lib/config.ts` | Única lectura de variables de entorno (`NEXT_PUBLIC_API_URL`). Nunca guarda secretos. |
| `lib/session.ts` | Única fuente de la sesión: token en `localStorage`, `useSession()`, `saveToken()` y `clearSession()`. |
| `lib/api.ts` | Único cliente HTTP: una función por endpoint (`api.getProducts()`, etc.) y `ApiError` con los mensajes de la API. |
| `lib/types.ts` | Forma de los datos de la API. |
| `lib/product-schema.ts` | Validación del formulario con zod. **Mismas reglas que la API** (`api/src/products/products.schemas.ts`): si cambia una, cambiar ambas. |
| `lib/product-list.ts` | Filtro (descripción o UPC, sin distinguir mayúsculas ni tildes) y orden del listado. Lógica pura. |
| `lib/format.ts` | Formato de fechas solo para mostrar: `formatDate()` → "15 ene 2026, 14:30 UTC" y `formatDateParts()` para la tabla. |
| `components/ui.tsx` | Piezas visuales base con las clases de Tailwind: `Button` y `ButtonLink` (variantes y tamaños), `Badge`, `Field`, `ErrorMessages` y `SuccessMessage`. |
| `components/ProductForm.tsx` | Formulario de crear y editar: validación, aviso de UPC repetido y listas Categoría → SubCategoría. |
| `components/DeleteProductButton.tsx` | Eliminar con confirmación; se usa en el listado y en el detalle. |
| `components/AdminOnly.tsx` | Muestra su contenido solo al admin (crear y editar). |
| `app/login/page.tsx` | Login. |
| `app/products/layout.tsx` | Protege todas las pantallas de productos y muestra el encabezado con el logout. |
| `app/products/page.tsx` | Tabla con todos los productos (con su Id), buscador por descripción o UPC, orden por columna (clic en el encabezado) y mensajes de confirmación (`?mensaje=creado`, `actualizado` o `eliminado`). |
| `app/products/new/page.tsx`, `[id]/page.tsx`, `[id]/edit/page.tsx` | Crear, detalle y editar. |
| `app/page.tsx` | `/` redirige a `/products` o a `/login`. |

## Formulario de producto

1. Al enviar, valida con `productFormSchema`: los tres campos obligatorios y el UPC de 12 dígitos. Los errores aparecen debajo de cada campo.
2. Pide el listado completo y avisa si el UPC ya existe (HU-02 #5). La garantía final es el 409 de la API.
3. Llama a `onSave` (crear o editar) y vuelve al listado con el mensaje de confirmación.

Al cambiar la categoría se limpia la subcategoría y se piden las de la nueva (HU-E3). Solo se muestran las subcategorías de la categoría elegida. La auditoría no se edita: la fija la API ([0025](../decisiones/0025-auditoria-la-fija-la-api.md)); en la edición se muestra como información.

## Roles en la interfaz

El manager no ve "Nuevo producto", "Editar" ni "Eliminar", y `AdminOnly` le bloquea `/products/new` y `/products/[id]/edit` si las escribe en la URL. Es solo interfaz: la API responde 403 de todos modos.
| `next.config.ts` | Carga el `.env` de la raíz y lista las variables que llegan al navegador. |

## Sesión

```text
Login correcto ─► saveToken()  → localStorage + aviso a quien use useSession()
useSession()   ─► undefined (todavía no se sabe) | null (sin sesión) | { token, email, role }
Logout o 401   ─► clearSession() → el layout de productos redirige a /login
```

- El correo y el rol se leen del propio token, sin verificar la firma: solo deciden qué se muestra. La API vuelve a validar todo.
- `useSession()` reacciona también a los cambios en otras pestañas (evento `storage`).

## Peticiones

`lib/api.ts` pone el token en `Authorization: Bearer` (GET) o en el campo `token` del body (POST, PATCH, DELETE). El login es un `POST` con usuario y contraseña en el body. Si la API responde 401 con una sesión abierta (token inválido o vencido a las 8 horas), la cierra. Si no se puede conectar, lanza `ApiError` con un mensaje claro.

## Cambios frecuentes

- **Nueva llamada a la API:** agregar una función en el objeto `api` de `lib/api.ts`. Las pantallas nunca llaman a `fetch` directamente.
- **Nueva pantalla protegida:** crearla dentro de `app/products/`; el layout ya exige sesión. Las pantallas que usan la sesión llevan `"use client"`.
- **Cambiar el aspecto de botones o campos:** `components/ui.tsx`.
- **Cambiar la URL de la API o el secreto:** `NEXT_PUBLIC_*` en el `.env` de la raíz, y **reiniciar `npm run dev`**: Next fija estos valores al compilar.

## Problema conocido en desarrollo

Si el Front sigue mostrando estilos o código viejos después de un cambio, borrar la caché de Turbopack (`web/.next`) y volver a ejecutar `npm run dev`.
