// Único lugar de la API que lee variables de entorno (docs/decisiones/0010-carga-del-env-en-la-api.md).
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// El .env del proyecto está en la raíz del repo. Si no existe, se usan las variables del entorno.
const envFile = new URL('../../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}: revisa el .env de la raíz del proyecto.`);
  }
  return value;
}

function jwtSecret(): string {
  const secret = required('JWT_SECRET');
  // HS256 necesita una clave de al menos 32 bytes para ser segura.
  if (secret.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres.');
  return secret;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required('DATABASE_URL'),
  /** Firma y valida los tokens. Solo lo conoce la API (docs/decisiones/0032). */
  jwtSecret: jwtSecret(),
  /** Duración del token: una jornada de trabajo (docs/decisiones/0032). */
  jwtExpiresIn: '8h' as const,
  /** Origen del Front, el único que el navegador deja llamar a la API (docs/decisiones/0034). */
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3001',
  /** true: los errores 500 incluyen el detalle técnico. Siempre quedan en el log (docs/decisiones/0034). */
  errorDetails: process.env.ERROR_DETAILS === 'true',
  /** CSV de la carga inicial: data/productos.csv en la raíz del repo. */
  csvPath: fileURLToPath(new URL('../../data/productos.csv', import.meta.url)),
};
