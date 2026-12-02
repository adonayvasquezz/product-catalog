# 07 · Hito 5: Front, login y sesión

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0029 a 0031](../../docs/decisiones/README.md), `web/src/lib/`, `web/src/components/ui.tsx`, login y layout protegido

## Prompt

> Seguir al hito 5

Por el poco tiempo que quedaba (entrega a las 10 p. m.), la IA preguntó juntas las decisiones de los hitos 5 y 6. Antes leyó la documentación de Next 16 incluida en `web/node_modules/next/dist/docs`, como indica `web/AGENTS.md`.

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| Peticiones a la API | `fetch` con un cliente propio | `fetch` con un cliente propio |
| Formulario y validación | Estado propio + zod | Estado propio + zod |
| Fechas en pantalla | UTC tal cual | UTC tal cual |
| Estructura del Front (con vista previa) | Páginas separadas, un cliente HTTP y un módulo de sesión | Aceptada |

## Problemas encontrados y corregidos

- **La plantilla activó Cache Components.** `create-next-app --yes` dejó `cacheComponents: true` y `partialPrefetching: true` en `next.config.ts`, en contra de la decisión 0007. Se quitaron.
- **Estilos viejos:** el navegador recibía el CSS de la plantilla (fondo negro) aunque el archivo en disco era nuevo. Era la caché de Turbopack en `web/.next`; se borró y quedó documentado en `frontend.md`.
- **El secreto no llegaba al navegador:** el login respondía "Falta el header X-Jwt-Secret". `loadEnvConfig` de `@next/env` comparte su caché con Next, que vuelve a cargar el entorno desde `web/` y pisa las variables de la raíz. Se reemplazó por `process.loadEnvFile` (el mismo mecanismo que la API, decisión 0010), con las variables `NEXT_PUBLIC_*` listadas en la opción `env` de `next.config.ts`, y se quitó la dependencia `@next/env`.

## Ajustes de la IA

- `JWT_SECRET` pasó a `NEXT_PUBLIC_JWT_SECRET` en el `.env` (la API no lo lee: el secreto llega en cada request) y se agregó `NEXT_PUBLIC_API_URL`.
- `useSession()` usa `useSyncExternalStore`: no lee `localStorage` durante el render en el servidor, y reacciona a otras pestañas.
- Se quitaron las fuentes de Google y las imágenes de la plantilla: menos dependencias externas.

## Verificación (en el navegador del panel)

- Sin sesión, `/` y `/products` redirigen a `/login`.
- Contraseña incorrecta: se muestra "La contraseña es incorrecta".
- Login de admin: va a `/products`, guarda el token en `localStorage` y la pantalla carga los 110 productos (el cliente HTTP envía `X-Jwt-Secret` y el token).
- Al recargar la página, la sesión se mantiene.
- Cerrar sesión borra el token y vuelve al login.
- Con un token inválido en `localStorage`, la API responde 401 y el Front cierra la sesión solo.
- Tipos y linter del Front sin errores; en la consola solo los 400 y 401 provocados en las pruebas.
