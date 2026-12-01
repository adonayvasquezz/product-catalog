# 0018 · Validación y normalización de las filas del CSV

- **Estado:** Aceptada
- **Fecha:** 2026-12-01 · **Hito:** 2

## Contexto

Unas 20 filas del CSV tienen problemas ([hallazgos del plan](../../ia/planes/plan-por-hitos.md#hallazgos-del-csv)). Todas se guardan tal cual en `import_rows` ([0014](0014-tabla-de-importacion.md)); aquí se decide cuáles entran al catálogo.

## Decisión

Criterio general: **se normaliza el formato, nunca se adivina un dato.**

| Línea (Id) | Problema | Resultado |
|---|---|---|
| Todas | Espacios sobrantes; códigos en minúsculas (107, 108) | Se normalizan (sin espacios, códigos en MAYÚSCULAS), con advertencia |
| 17 (2) | Fila idéntica a la línea 3 | `duplicate` |
| 11 (101) | Mismo UPC que la línea 10 con otro producto | `rejected`: gana la primera aparición |
| 32 (103) | UPC de 11 dígitos | `rejected`: no se rellena con ceros |
| 39 (104) | UPC `4.24E+11` (notación de Excel) | `rejected` |
| 45 (105) | Letra O dentro del UPC | `rejected`: no se corrige |
| 49 (106) | Dígito verificador UPC-A inválido | `loaded` con advertencia |
| 76 (111) | Descripción vacía | `loaded`: no es obligatoria |
| 81 (112) | Categoría `BEB` con subcategoría `LAC-LEC` | `rejected` |
| 86 (113) | Categoría vacía | `rejected`: no se infiere |
| 91 (114) | Subcategoría vacía | `rejected` |
| 96 (50) | `Id` repetido, otro producto | `loaded`: el `Id` del CSV no es llave |
| 101 (115) | Fecha `2026-02-30` (no existe) | `rejected` |
| 106 (116) | Fecha `15/03/2026 10:00` | `loaded`: se convierte a `2026-03-15T10:00:00Z` (dd/mm/aaaa, en UTC), con advertencia |
| 111 (117) | `UpdatedDate` anterior a `DateAdded` | `loaded` con advertencia |
| 116 (118) | 10 columnas (coma sin comillas) | `rejected` |

- **Subcategoría → categoría:** la define la base de datos si la subcategoría ya existe; si no, su primera aparición válida en el archivo.
- **Dígito verificador:** solo genera una advertencia en la carga. La API no lo exigirá, porque el PDF solo pide 12 dígitos y así no se rechazan códigos de prueba.
- **Formato de fecha alternativo:** solo `dd/mm/aaaa HH:mm` (o con segundos), interpretado en UTC como dice el PDF. Cualquier otro formato se rechaza.

## Alternativas

- **Rechazar también 106 y 117:** catálogo más estricto, pero se perderían dos productos que sí cumplen las reglas del PDF.
- **No convertir la fecha de la 116:** era la propuesta inicial de la IA; se prefirió convertirla porque el formato se entiende sin ambigüedad.
- **Interpretar la 116 en hora de El Salvador:** contradice "todas las fechas están en UTC".

## Consecuencias

- Resultado esperado con el CSV entregado: 120 filas → 110 cargadas, 1 duplicada y 9 rechazadas; 5 categorías y 17 subcategorías.
- Cada advertencia o rechazo queda en `import_rows.reason` y en el resumen de la carga.
