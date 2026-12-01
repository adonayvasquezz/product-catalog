# Base de datos

Cómo funciona la persistencia de la API y dónde cambiarla. Por qué está así: decisiones [0009](../decisiones/0009-orm-prisma.md) a [0014](../decisiones/0014-tabla-de-importacion.md).

## Piezas

| Archivo | Qué hace |
|---|---|
| `api/prisma/schema.prisma` | El esquema: tablas, relaciones e índices. Única fuente de verdad del modelo. |
| `api/prisma/migrations/` | SQL versionado que crea y modifica las tablas. |
| `api/prisma.config.ts` | Configuración de la CLI de Prisma; carga el `.env` de la raíz. |
| `api/src/generated/prisma/` | Cliente tipado que genera Prisma. No se versiona: se crea en el `postinstall`. |
| `api/src/config.ts` | Lee `DATABASE_URL` y el resto de variables, una sola vez. |
| `api/src/prisma/` | `PrismaModule` y `PrismaService`: la única conexión a la BD. |

## Modelo

```text
categories 1──N subcategories 1──N products        users        import_rows
```

- La categoría de un producto se obtiene de su subcategoría; no se guarda en `products`.
- `products.upc_code` es `char(12)`, único, con un `CHECK` de exactamente 12 dígitos.
- Las fechas son `timestamptz(0)`: UTC y sin fracciones de segundo.
- `import_rows` guarda cada línea del CSV con su estado; no tiene relaciones.

## Usar la BD desde un módulo

Importar `PrismaModule` en el módulo e inyectar `PrismaService` en el servicio:

```ts
constructor(private readonly prisma: PrismaService) {}
```

## Cambiar el esquema

1. Editar `api/prisma/schema.prisma`.
2. En `api/`: `npm run db:migrate:dev -- --name <que-cambio>`. Crea la migración, la aplica y regenera el cliente.
3. Revisar el SQL generado en `prisma/migrations/` antes del commit.

**Restricciones que Prisma no expresa** (como un `CHECK`): crear la migración con `npm run db:migrate:dev -- --name <que-cambio> --create-only`, agregar el SQL a mano y aplicarla con `npm run db:migrate`. Ejemplo: `products_upc_code_check` al final de la migración inicial. Prisma no intenta borrar esas restricciones en migraciones posteriores.
