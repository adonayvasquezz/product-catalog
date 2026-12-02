# 0031 · Fechas en UTC en pantalla

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 5 (se implementa en el 6)

## Contexto

El PDF (§4, HU-02) maneja todas las fechas en UTC ISO 8601. La API las devuelve como `2026-01-15T14:30:00Z`.

## Decisión

Se muestran **en UTC**, con un formato legible que se aplica solo al mostrarlas (`web/src/lib/format.ts`): `15 ene 2026, 14:30 UTC`; en la tabla, el día y la hora van en dos líneas. Los datos siguen en UTC ISO 8601.

## Alternativas

- **Hora local del navegador:** más natural para quien la lee, pero dos personas en distintas zonas verían horas distintas, y se apartaría del formato del PDF.

## Consecuencias

- Todos ven la misma hora. Un usuario en El Salvador (UTC−6) debe restar 6 horas para obtener su hora local.
