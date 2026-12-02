# 09 · Correcciones de seguridad

- **Fecha:** 2026-12-01
- **Herramienta:** Claude Code (app de escritorio), modelo Claude Opus 5.5
- **Resultado:** decisiones [0032 a 0035](../../docs/decisiones/README.md), que reemplazan a 0015, 0020, 0021 y 0024 y actualizan 0026

## Prompts

> Quiero que me listes los huecos de seguridad que existen y los resueltos, así como las malas prácticas.

La IA respondió con tres tablas: 15 huecos abiertos ordenados por severidad (origen y forma de corregirlos), 14 riesgos ya resueltos o mitigados y las malas prácticas, separadas entre las impuestas por el PDF y las del proyecto.

> Habíamos dejado el hueco de seguridad del token porque pensé que era por motivos de la entrevista, pero acabo de leer de nuevo el correo y menciona que las historias de usuario están redactadas por un Product Owner (perfil no técnico), por lo que entonces sí eran errores, entonces vamos a arreglarlos, empezando por el del jwt. Dejaremos el del .env versionado porque menciona que es para que el evaluador no tenga que configurar nada.

## Decisiones consultadas

| Pregunta | Recomendación de la IA | Respuesta |
|---|---|---|
| Secreto JWT | Solo en la API; el Front deja de enviarlo | Solo en la API |
| Expiración del token | 8 horas | 8 horas |
| Qué otros huecos arreglar hoy | (selección múltiple) | Login seguro (R5), login por POST (R1), errores sin detalle y CORS (R9, R14), y **evaluar proteger `POST /load` con autenticación** |
| Cómo proteger `POST /load` si la carga crea los usuarios | Público solo mientras no haya usuarios | **Siempre admin; la API crea los usuarios al arrancar** |

## Ajustes de la IA durante la implementación

- **Secreto nuevo** aleatorio de 64 caracteres en el `.env`; la API no arranca si `JWT_SECRET` tiene menos de 32.
- **Login en tiempo constante:** si el usuario no existe, se verifica igual un hash de relleno, para que la demora no lo delate.
- **Límite de 10 intentos por minuto** (no 5), para no estorbar a quien pruebe la API a mano.
- **Duración del token como constante** (`'8h'` en `config.ts`), para que los tipos de `jsonwebtoken` la acepten sin conversiones.
- **El resumen de la carga ya no informa usuarios creados:** los crea `auth/initial-users.ts` al arrancar.

## Verificación

- Al arrancar, la API volvió a crear a `manager`, que se había borrado para la prueba.
- `GET /auth/login` → 404. `POST /auth/login`: 400 sin datos; el mismo 401 "Usuario o contraseña incorrectos" para un usuario inexistente y para una contraseña incorrecta.
- El token dura 8 horas (`exp - iat = 28800`).
- Un token fabricado con un secreto inventado, y otro firmado con el secreto viejo `cambia-este-secreto`: **401** (el hueco R2 quedó cerrado).
- `POST /load`: 401 sin token, 403 para el manager, 200 para el admin.
- CORS: la API responde con `http://localhost:3001` como único origen permitido.
- Al décimo intento de login en un minuto: 429 con un mensaje claro, que el Front también muestra.
- Con la BD detenida, el 500 trae solo el mensaje y el `errorId`, sin detalle técnico.
- En el navegador, el Front inicia sesión por POST sin enviar el secreto y carga los 110 productos.
- Los comandos de carga del README (bash y PowerShell) se ejecutaron tal como están escritos.
