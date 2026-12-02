# Front (Next.js)

Cómo está armado el Front y dónde cambiarlo. Por qué está así: decisiones [0029](../decisiones/0029-arquitectura-del-front.md) a [0031](../decisiones/0031-fechas-en-utc-en-pantalla.md).

## Piezas

| Archivo (`web/src/`) | Qué hace |
|---|---|
| `lib/config.ts` | Única lectura de variables de entorno (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_JWT_SECRET`). |
| `lib/session.ts` | Única fuente de la sesión: token en `localStorage`, `useSession()`, `saveToken()` y `clearSession()`. |
| `lib/api.ts` | Único cliente HTTP: una función por endpoint (`api.getProducts()`, etc.) y `ApiError` con los mensajes de la API. |
| `lib/types.ts` | Forma de los datos de la API. |
| `components/ui.tsx` | Piezas visuales base (`Button`, `ButtonLink`, `Field`, `ErrorMessages`) con las clases de Tailwind. |
| `app/login/page.tsx` | Login. |
| `app/products/layout.tsx` | Protege todas las pantallas de productos y muestra el encabezado con el logout. |
| `app/page.tsx` | `/` redirige a `/products` o a `/login`. |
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

`lib/api.ts` agrega `X-Jwt-Secret` a toda petición y pone el token en `Authorization: Bearer` (GET) o en el campo `token` del body (POST, PATCH, DELETE). Si la API responde 401 con una sesión abierta, la cierra. Si no se puede conectar, lanza `ApiError` con un mensaje claro.

## Cambios frecuentes

- **Nueva llamada a la API:** agregar una función en el objeto `api` de `lib/api.ts`. Las pantallas nunca llaman a `fetch` directamente.
- **Nueva pantalla protegida:** crearla dentro de `app/products/`; el layout ya exige sesión. Las pantallas que usan la sesión llevan `"use client"`.
- **Cambiar el aspecto de botones o campos:** `components/ui.tsx`.
- **Cambiar la URL de la API o el secreto:** `NEXT_PUBLIC_*` en el `.env` de la raíz, y **reiniciar `npm run dev`**: Next fija estos valores al compilar.

## Problema conocido en desarrollo

Si el Front sigue mostrando estilos o código viejos después de un cambio, borrar la caché de Turbopack (`web/.next`) y volver a ejecutar `npm run dev`.
