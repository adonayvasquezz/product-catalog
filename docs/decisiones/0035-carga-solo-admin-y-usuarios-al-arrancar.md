# 0035 · `POST /load` solo para admin; usuarios iniciales al arrancar

- **Estado:** Aceptada (reemplaza a [0015](0015-carga-por-endpoint.md); los usuarios dejan de crearse en la carga de [0017](0017-recarga-el-csv-sobrescribe.md))
- **Fecha:** 2026-12-01 · **Riesgo del plan:** R13

## Contexto

`POST /load` era público: cualquiera podía relanzar la carga, pisar las ediciones hechas en la app y revivir productos eliminados. Pero la carga era la que creaba los usuarios, así que no podía exigir login desde el principio.

## Decisión

- La API **crea los usuarios iniciales al arrancar** si faltan (`api/src/auth/initial-users.ts`). Una contraseña cambiada por soporte se respeta.
- `POST /load` exige **token de admin**, en el body como toda escritura: 401 sin token, 403 al manager.

## Alternativas

- **Público solo mientras no haya usuarios** (era la recomendación de la IA): instalación sin login, pero con una regla condicional que hay que explicar.
- **Comando `npm run db:load`:** sin exposición HTTP, pero cambia el mecanismo ya hecho.

## Consecuencias

- Una regla simple, igual que cualquier escritura: solo el admin modifica datos.
- La instalación necesita iniciar sesión antes de cargar (un paso más en el README).
- Los usuarios existen apenas arranca la API, antes de la carga (HU-01 #6 se sigue cumpliendo).
