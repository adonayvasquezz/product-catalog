# 10 · Hito 7: cierre de lo obligatorio

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** sección "Supuestos y decisiones" en el README, [`docs/seguridad.md`](../../docs/seguridad.md), resumen del criterio en [`ia/README.md`](../README.md) y prueba de instalación desde una copia limpia

## Prompts

> Quiero que hagamos también los demás hitos porque creo que no llevarían mucho tiempo, o piensas que se demorarían mucho los tests?

La IA estimó cada parte (hito 7 ~35 min, pruebas ~25 min, `/health` ~5 min, API en Docker ~25 min con más riesgo). Recomendó cerrar primero lo obligatorio y hacer push, y dejar los extras para después.

> Sí, me gusta ese orden, solo para confirmar antes, ¿ya están todos los huecos de seguridad y malas prácticas resueltas? Revisa el PDF una vez más rápidamente

La IA releyó el PDF completo y lo cruzó con el código. Respondió que no estaba todo resuelto: separó los requisitos ya corregidos de los riesgos todavía abiertos (`.env` versionado, token en `localStorage`, logout sin revocación, token en el body, sin `helmet`…) y de las malas prácticas. Recomendó documentarlos en lugar de seguir corrigiendo, por el tiempo.

> Sí, al hito 7

## Qué hizo la IA

- **`docs/seguridad.md`:** qué está protegido, qué queda pendiente (con severidad y cómo se corrige) y una lista de pasos antes de desplegar.
- **"Supuestos y decisiones" en el README:** el supuesto principal (historias de un PO no técnico) y una tabla de "qué pedía el PDF → qué se hizo → por qué", con enlace a cada decisión.
- **`ia/README.md`:** resumen del proceso, del criterio aplicado (cuándo el desarrollador no siguió a la IA y qué errores de la IA se detectaron) y un índice de los prompts.
- **Prueba desde una copia limpia:** solo los archivos del repositorio, sin `node_modules` ni cachés, en una carpeta temporal y con una base de datos temporal. Se siguieron los pasos del README con Node 22 y npm 10, igual que el evaluador. El resultado está en la sección siguiente.

## Verificación desde la copia limpia

Copia del commit `66697c8` (solo archivos del repo), Node 22.23.5, npm 10.9.9 y una base de datos nueva:

- API: `npm ci` instala sin el error de npm 10 (usa el lockfile), y el `postinstall` genera el cliente de Prisma. `npm run db:migrate` crea las tablas.
- Al arrancar, la API crea los 2 usuarios iniciales.
- Login por POST → token. `POST /load` con el token del admin → 5 categorías, 17 subcategorías, 110 productos; 120 filas → 110 cargadas, 1 duplicada, 9 rechazadas.
- `GET /products` → 110 productos, con ids desde 1.
- Front: `npm ci` y `npm run build` sin errores; se generan las 7 rutas.

Al terminar se apagó la API de prueba y se borró la base de datos temporal.
