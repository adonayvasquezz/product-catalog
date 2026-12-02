# 0021 · Mensajes de login específicos

- **Estado:** Reemplazada por [0033](0033-login-seguro.md)
- **Fecha:** 2026-12-01 · **Hito:** 3 · **Riesgo del plan:** R5

## Contexto

HU-03 #2 pide que, con credenciales inválidas, el 401 indique si el usuario no existe o si la contraseña es incorrecta, "para saber qué corregir".

## Decisión

El login responde 401 con "El usuario … no existe" o con "La contraseña es incorrecta", según el caso.

## Alternativas

- **Mensaje genérico** ("Usuario o contraseña incorrectos") (era la recomendación de la IA): práctica estándar de OWASP, porque no revela qué correos están registrados.

## Consecuencias

- Se cumple HU-03 #2 y el usuario sabe qué dato corregir.
- Cualquiera puede averiguar qué correos existen probando uno por uno. En un despliegue real convendría un mensaje genérico y limitar los intentos de login.
