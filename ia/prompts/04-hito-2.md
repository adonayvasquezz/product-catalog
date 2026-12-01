# 04 · Hito 2: carga inicial del CSV

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0015 a 0018](../../docs/decisiones/README.md), módulo `api/src/import/` y `POST /load`

## Prompt

> Seguir al hito 2

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| Mecanismo de carga | Comando `npm run db:load` | **Endpoint `POST /load` sin token** |
| Lector CSV | csv-parse | csv-parse |
| Al repetir la carga, ¿qué pasa con los productos existentes? | Respetar la BD (solo insertar lo que falta) | El usuario preguntó qué dice el PDF; la IA aclaró que solo exige no duplicar. Respuesta: **el CSV sobrescribe** |
| Tratamiento de cada fila problemática (tabla con vista previa) | Normalizar formato y nunca adivinar; 109 productos | Aceptado, **más convertir fechas en otro formato si se entienden** |
| Interpretación de `15/03/2026 10:00` | dd/mm/aaaa en UTC | dd/mm/aaaa en UTC |

## Ajustes de la IA durante la implementación

- **Usuarios iniciales:** solo se crean si no existen, aunque el CSV sobrescriba los productos. No están en el CSV, y así una contraseña cambiada por soporte no se pierde.
- **Advertencias de normalización:** cuando se quitan espacios o se pasan códigos a mayúsculas, queda una advertencia en el motivo de la fila.
- **Comando de reseteo de contraseñas (0013):** pasa al hito 3. Sin un comando de carga ya no hay infraestructura de comandos que reutilizar, y encaja mejor con la autenticación.
- **Hash propio con scrypt:** se siguió la decisión 0013, aunque la guía oficial de Nest 12 ofrece `PasswordHasher` en `@nestjs/authentication`; ese paquete se evaluará en el hito 3.
- **`npm audit`:** reporta una vulnerabilidad ReDoS en `effect`, una dependencia de la configuración de Prisma. La única corrección que propone npm es bajar a Prisma 6, así que se mantiene Prisma 7 y se documenta.

## Verificación

- Primera carga: 120 filas → 110 cargadas, 1 duplicada, 9 rechazadas; 5 categorías y 17 subcategorías. Cada motivo coincide con la línea esperada.
- Segunda carga: 0 registros nuevos, 110 productos actualizados, mismos conteos en la BD. Una descripción editada a mano volvió al valor del CSV; un hash de contraseña cambiado a mano se respetó.
- Contraseñas guardadas como `scrypt$…`; se verifican con la correcta y fallan con otra.
- `010433218194` conserva el cero; la línea 106 queda como `2026-03-15T10:00:00Z`; la línea 116 se guarda intacta en `import_rows`.
