// Único lugar del Front que lee variables de entorno. Vienen del .env de la raíz (next.config.ts)
// y Next las fija en el código del navegador al compilar (por eso llevan el prefijo NEXT_PUBLIC_).

export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
  /**
   * RIESGO DE SEGURIDAD ACEPTADO (docs/decisiones/0020): el PDF exige que el Front envíe el
   * secreto JWT en cada petición, así que queda visible en el navegador. Corregir antes de desplegar.
   */
  jwtSecret: process.env.NEXT_PUBLIC_JWT_SECRET ?? "",
};
