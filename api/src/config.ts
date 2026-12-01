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

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required('DATABASE_URL'),
  /** CSV de la carga inicial: data/productos.csv en la raíz del repo. */
  csvPath: fileURLToPath(new URL('../../data/productos.csv', import.meta.url)),
};
