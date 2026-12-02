import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import path from "node:path";

// El .env del proyecto es único y está en la raíz del repo (docs/decisiones/0004); Next solo lee
// el de su propia carpeta. Se carga igual que en la API (docs/decisiones/0010).
const envFile = path.resolve(process.cwd(), "..", ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const nextConfig: NextConfig = {
  // Variables que llegan al código del navegador (se fijan al compilar). Se listan aquí porque
  // vienen del .env de la raíz. Se leen en src/lib/config.ts.
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_JWT_SECRET: process.env.NEXT_PUBLIC_JWT_SECRET,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
