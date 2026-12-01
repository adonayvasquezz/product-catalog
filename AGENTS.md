# AGENTS.md

Guía para cualquier persona o agente de IA que trabaje en este repositorio. Léela antes de cambiar código.

## Contexto en 30 segundos

- **Qué es:** catálogo de productos identificados por código UPC (prueba técnica).
- **Fuente de verdad:** el documento de la prueba técnica, `PruebaTecnica_Productos_UPC.pdf`. No está en el repositorio: hay una copia local junto a la carpeta del proyecto (`../PruebaTecnica_Productos_UPC.pdf`). Las referencias como "PDF §7" o "HU-02 #5" apuntan a sus secciones. Si algo no está claro o choca con buenas prácticas, se consulta antes de implementar.
- **Stack obligatorio:** NestJS (API), Next.js (Front), PostgreSQL (vía `docker-compose.yml`).
- **Plan de trabajo:** [`ia/planes/plan-por-hitos.md`](ia/planes/plan-por-hitos.md).

## Principios

El objetivo es construir un proyecto profesional, ordenado, fácil de entender y mantener, sin sobreingeniería.

### 1. Organización del código

- Estructura de carpetas clara e intuitiva.
- Separación de responsabilidades.
- Código sencillo de leer y comprender rápidamente.
- Evitar archivos demasiado extensos y responsabilidades mezcladas.
- No introducir patrones o abstracciones innecesarias.

### 2. Mantenibilidad

- Evitar duplicar código y lógica de negocio.
- Mantener una única fuente de verdad para cada responsabilidad.
- Definir claramente dónde realizar cada tipo de cambio.
- Reutilizar servicios, componentes y utilidades cuando tenga sentido.
- Evitar acoplamiento innecesario.

### 3. Documentación jerárquica

La documentación se organiza en cuatro niveles (ver [Dónde va cada documento](#dónde-va-cada-documento)):

1. **Visión general:** qué hace el proyecto y cómo ejecutarlo.
2. **Arquitectura:** estructura, módulos y responsabilidades.
3. **Implementación:** cómo funcionan las partes importantes y dónde modificarlas.
4. **Decisiones técnicas:** por qué se eligieron determinadas soluciones.

Documentación concisa, actualizada y sin información duplicada.

### 4. Criterios para trabajar con IA

- Analizar la arquitectura existente antes de implementar cambios.
- Verificar si ya existe una solución antes de crear otra.
- Justificar nuevas dependencias, abstracciones o patrones.
- Preferir siempre la solución más sencilla que cumpla los requisitos.
- No modificar la arquitectura sin justificarlo.

## Reglas de trabajo

- **Decisiones técnicas:** siempre se consultan al usuario, con la opción recomendada primero y sus pros y contras en resumen. No se implementa una decisión sin respuesta.
- **Momento de preguntar:** al iniciar cada hito. Antes, solo si la duda bloquea el trabajo actual.
- **Registro:** toda decisión tomada se guarda en [`docs/decisiones/`](docs/decisiones/README.md), un archivo por decisión.
- **Commits:** los hace el desarrollador; la IA solo sugiere el mensaje. Pequeños e incrementales, con [Conventional Commits](https://www.conventionalcommits.org/) en español, como los ejemplos del PDF (`feat(auth): agregar login con JWT HS256`).
- **Documentación en el mismo commit:** si un cambio de código vuelve falsa una línea de la documentación, se corrige en ese mismo commit.

## Ciclo de cada hito

1. Leer el README, `docs/arquitectura.md` y las decisiones vigentes.
2. Presentar las decisiones pendientes del hito y esperar respuesta.
3. Registrar las decisiones en `docs/decisiones/`.
4. Implementar en commits pequeños.
5. Verificar el criterio de terminado del hito.
6. Actualizar la documentación del nivel que corresponda y el registro de `ia/`.

## Dónde va cada documento

| Nivel | Archivo | Contenido |
|---|---|---|
| 1. Visión general | [`README.md`](README.md) | Qué hace, cómo levantarlo, carga inicial, credenciales, supuestos (enlaza a las decisiones) |
| 2. Arquitectura | `docs/arquitectura.md` | Estructura de carpetas, módulos y responsabilidades |
| 3. Implementación | `docs/implementacion/` | Cómo funciona cada parte y dónde modificarla |
| 4. Decisiones | [`docs/decisiones/`](docs/decisiones/README.md) | Por qué se eligió cada solución |
| Uso de IA | [`ia/`](ia/README.md) | Prompts, planes y qué se aceptó, modificó o descartó (exigido por el PDF) |

Cada dato vive en un solo lugar; los demás documentos enlazan a él.
