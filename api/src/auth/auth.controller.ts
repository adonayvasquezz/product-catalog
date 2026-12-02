import { BadRequestException, Controller, Get, Headers, Query } from '@nestjs/common';
import { Public } from './auth.decorators.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** GET /auth/login?username=…&password=…, con el header X-Jwt-Secret (PDF §7, docs/decisiones/0024). */
  @Public()
  @Get('login')
  login(
    @Query('username') username?: string,
    @Query('password') password?: string,
    @Headers('x-jwt-secret') secret?: string,
  ): Promise<{ accessToken: string }> {
    const missing = [!username && 'username', !password && 'password', !secret && 'el header X-Jwt-Secret'].filter(
      Boolean,
    );
    if (missing.length > 0) throw new BadRequestException(`Falta ${missing.join(', ')}`);
    return this.authService.login(username!, password!, secret!);
  }
}
