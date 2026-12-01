# 0006 · Estilos del Front con Tailwind CSS

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 0 (adelantada desde el hito 5)

## Contexto

`create-next-app` configura los estilos al crear el proyecto, así que la decisión se adelantó del hito 5 al hito 0.

## Decisión

**Tailwind CSS**, en la versión que instala `create-next-app`.

## Alternativas

- **CSS Modules:** JSX más limpio y sin dependencias, pero un archivo `.module.css` por componente y más lento de escribir.
- **shadcn/ui:** componentes listos y accesibles, pero agrega muchos archivos generados y dependencias (Radix) que habría que justificar.

## Consecuencias

- Rápido para construir un CRUD sin archivos CSS extra.
- Para que el JSX siga legible, las clases repetidas se encapsulan en unos pocos componentes base (botón, campo de formulario) en lugar de copiarse.
