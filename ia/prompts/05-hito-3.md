# 05 · Hito 3: autenticación, roles y categorías

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0019 a 0024](../../docs/decisiones/README.md), módulos `auth/` y `categories/`, comando de reseteo de contraseñas

## Prompt

> Sigamos

Antes, el usuario preguntó por qué la carga crea usuarios si no están en el CSV. La IA explicó que HU-01 #6 exige que existan al terminar la carga, y que se crean solo si faltan para que una carga pública (`POST /load`) no devuelva la contraseña del admin a su valor publicado. El usuario lo aceptó.

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| R2: secreto JWT enviado por el Front | Secreto solo en la API | **Literal, como el PDF**: "sé que es un riesgo de seguridad pero estoy siguiendo las instrucciones; en un despliegue se debe corregir de manera obligatoria" |
| R5: mensaje del 401 del login | Genérico | **Específico, como el PDF** |
| R6: dónde leer el token | Header o body en un guard | **"Eliminar debe ser método DELETE"**: el usuario resolvió la contradicción de raíz |
| ¿Mantener también `GET /products/:id/delete`? | Solo `DELETE` | Solo `DELETE` |
| Regla del token con `DELETE` | Estricta por método | Estricta por método |
| Roles | Decorador por endpoint | Decorador por endpoint |
| Librería | `@nestjs/jwt` + guards propios | `@nestjs/jwt` + guards propios |
| Resto (R1, R3, R14 tal cual; categorías; `@Public` en `/load`; comando de reseteo) | Aceptar | Aceptado |

## Ajustes de la IA durante la implementación

- **Se quitó el ejemplo de la plantilla** (`AppController`, `AppService` y sus pruebas): con el guard global, `GET /` ya respondía 401. Su prueba se reemplazó por una real del hash de contraseñas.
- **Login con datos faltantes:** responde 400 (falta `username`, `password` o `X-Jwt-Secret`), no 401.
- **Categoría inexistente:** `GET /categories/XYZ/subcategories` responde 404.
- **El correo se normaliza** (sin espacios y en minúsculas) en el login y en el reseteo.

## Error encontrado y corregido

El comando de reseteo recibía al principio la contraseña como argumento. Al probarlo, `Manager123!` se guardó como `Manager123^!`: npm en Windows escapa el `!` para `cmd.exe`, y el `^` queda en el valor. La IA lo detectó porque el login fallaba tras el reseteo, encontró la contraseña real que se había guardado y cambió el comando para que **pida la contraseña por consola**. Eso también evita que quede en el historial de la terminal.

## Verificación (con curl contra la API)

- Login: 200 con el token (`{ sub, email, role }`, HS256, sin `exp`); 401 "El usuario … no existe"; 401 "La contraseña es incorrecta"; 400 sin `X-Jwt-Secret`.
- Categorías: 401 sin token, sin `X-Jwt-Secret`, con un token alterado o con otro secreto; 200 para admin y para manager; 404 con una categoría inexistente.
- **R2 demostrado:** un token fabricado con `role: admin` y un secreto inventado, enviado junto con ese secreto, responde 200.
- `POST /load` sigue siendo público. El preflight de CORS permite cualquier origen y los headers `authorization` y `x-jwt-secret`.
- Reseteo: la contraseña nueva funciona, la anterior no, y `manager` quedó con `Manager123!`.
- El 403 del rol se verificará en el hito 4, con los primeros endpoints de escritura.
