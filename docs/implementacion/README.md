# Implementación

Nivel 3 de la documentación: cómo funcionan las partes importantes y dónde modificarlas. Cada parte del sistema tendrá su propio archivo en esta carpeta cuando exista.

## ¿Dónde cambio…?

| Quiero… | Dónde | Notas |
|---|---|---|
| Cambiar una variable de entorno | `.env` (raíz) | Única fuente para BD, API y Front ([0004](../decisiones/0004-variables-de-entorno.md)) |
| Cambiar el puerto del Front | `web/package.json`, scripts `dev` y `start` | |
| Cambiar el puerto de la API | `api/src/main.ts` | 3000 por defecto |
| Agregar una dependencia a la API | `cd api` y `npx npm@11 install <paquete>` | Ver la nota siguiente |

## Dependencias de la API y npm 10

El npm 10.9 que trae Node 22 falla al resolver desde cero las dependencias opcionales de Vitest 4, con el error `Cannot read properties of null (reading 'edgesOut')`.

- **Instalar** (`npm install` o `npm ci`) funciona, porque usa el `package-lock.json` versionado.
- **Agregar o actualizar** dependencias de la API: usar npm 11 sin cambiar el npm global: `npx npm@11 install <paquete>`.
