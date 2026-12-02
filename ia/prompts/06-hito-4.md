# 06 · Hito 4: API de productos

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0025 a 0028](../../docs/decisiones/README.md), módulo `api/src/products/` y filtro global de errores

## Prompt

> Seguir al hito 4

Antes de proponer, la IA leyó la guía oficial de endpoints de Nest 12 (`api/.claude/skills/nestjs-feature`). De ahí salieron la validación nativa con zod (`StandardSchemaValidationPipe`) y la regla de traducir la violación del índice único a 409 en lugar de consultar antes.

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| R8: quién fija la auditoría | La API | La API |
| R9: detalle de los errores 500 | Detalle solo si `ERROR_DETAILS=true` | Detalle solo si `ERROR_DETAILS=true` |
| Validación | zod | zod |
| Contrato de productos (con vista previa) | PUT para editar | **PATCH**: "siguiendo la regla de solo 3 campos obligatorios… como medida de prevención por si se agrega algún otro dato al CSV en el futuro" |

La IA interpretó PATCH así: los tres campos obligatorios se exigen siempre (HU-02 #4) y los opcionales solo cambian si vienen. Lo dejó escrito en la decisión 0028 para que el usuario pudiera corregirlo.

## Ajustes de la IA durante la implementación

- **Un solo esquema** (`productInputSchema`) para POST y PATCH: las reglas son las mismas; lo que cambia es cómo el servicio trata un opcional ausente.
- **Mensajes 400 siempre como lista** (también los de la regla de subcategoría), con el formato `"campo: mensaje"` del validador.
- **Decorador `@CurrentUser()`** para obtener el usuario del token en los controladores.
- **El filtro de errores recibe `showDetails` en el constructor**, para poder probarlo sin depender del `.env`; incluye 3 pruebas unitarias.
- **Guía "Agregar un dato opcional nuevo"** en `docs/implementacion/productos.md`, porque fue el motivo para elegir PATCH.

## Verificación (con curl contra la API)

- Consultas: 110 productos para el manager; 404 si el id no existe; 400 si no es numérico; 401 sin token.
- Crear:
  - 401 con el token en el header en lugar del body; 403 para el manager.
  - 400 con los tres campos obligatorios a la vez, con un UPC de 11 dígitos, con una subcategoría de otra categoría o con una inexistente.
  - 409 con un UPC repetido.
  - 201 al crear; la auditoría falsa del body (`addedBy: "hacker"`, año 2000) se ignoró y quedó `admin@prueba.local` con la hora actual.
- Editar: 403 para el manager. Sin descripción, se conserva; con descripción vacía, se borra. 400 sin `categoryCode`, 409 con el UPC de otro producto, 404 con un id inexistente.
- Eliminar: 401 sin token, 403 para el manager, 204 para el admin y 404 al repetir. `GET /products/:id/delete` responde 404.
- 500: con la BD detenida, la respuesta trae `errorId` y el detalle técnico, y el log tiene el mismo `errorId` con el stack completo. Al levantar la BD, la API se recupera sola.
- Observación: los ids tienen saltos (cada recarga del CSV consume la secuencia). Es normal en PostgreSQL y quedó documentado.
