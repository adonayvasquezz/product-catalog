// Comando para soporte: asigna una contraseña nueva a un usuario (docs/decisiones/0013).
// Uso (en api/): npm run user:reset-password -- <email>
//
// La contraseña se pide por consola y no como argumento: así no queda en el historial de la
// terminal, y se evita que npm en Windows altere caracteres como "!" al pasarla a cmd.exe.
import { NestFactory } from '@nestjs/core';
import { createInterface } from 'node:readline/promises';
import { AuthModule } from '../auth/auth.module.js';
import { AuthService } from '../auth/auth.service.js';

async function main(): Promise<void> {
  const [email] = process.argv.slice(2);
  if (!email) throw new Error('Uso: npm run user:reset-password -- <email>');

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const password = await prompt.question(`Nueva contraseña para ${email}: `);
  prompt.close();
  if (!password) throw new Error('La contraseña no puede estar vacía');

  const app = await NestFactory.createApplicationContext(AuthModule, { logger: ['error'] });
  try {
    await app.get(AuthService).resetPassword(email, password);
    console.log(`Contraseña de ${email} actualizada.`);
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
