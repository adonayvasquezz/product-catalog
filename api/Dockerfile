# Imagen de la API (HU-E2). Se levanta con: docker compose --profile app up -d (docs/decisiones/0036).
FROM node:22-alpine

# Prisma necesita OpenSSL en Alpine.
RUN apk add --no-cache openssl

WORKDIR /app/api

# Primero las dependencias, para aprovechar la caché de Docker. El postinstall genera el cliente de Prisma.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

# Aplica las migraciones pendientes y arranca la API.
CMD ["sh", "-c", "npm run db:migrate && node dist/main.js"]
