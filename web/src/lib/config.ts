// Único lugar del Front que lee variables de entorno. Vienen del .env de la raíz (next.config.ts)
// y Next las fija en el código del navegador al compilar (por eso llevan el prefijo NEXT_PUBLIC_).
// Nunca debe haber secretos aquí: el secreto JWT solo lo conoce la API (docs/decisiones/0032).

export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
};
