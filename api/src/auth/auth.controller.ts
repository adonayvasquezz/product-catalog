import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { z } from 'zod';
import { Public } from './auth.decorators.js';
import { AuthService } from './auth.service.js';

const loginSchema = z.object({
  username: z.string({ error: 'es obligatorio' }).trim().min(1, 'es obligatorio'),
  password: z.string({ error: 'es obligatorio' }).min(1, 'es obligatorio'),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /auth/login con { username, password } en el body: las credenciales no viajan en la URL,
   * y hay un límite de intentos por IP (429) (docs/decisiones/0033).
   */
  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) { username, password }: z.infer<typeof loginSchema>) {
    return this.authService.login(username, password);
  }
}
