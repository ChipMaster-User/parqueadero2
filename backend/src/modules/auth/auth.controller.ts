import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService, LoginDto } from './auth.service';

class CambiarPasswordDto {
  password_actual: string;
  password_nuevo: string;
}

/**
 * Controlador de Autenticación
 * Rutas disponibles:
 *   POST /api/auth/login          → iniciar sesión
 *   POST /api/auth/logout         → cerrar sesión
 *   GET  /api/auth/perfil         → ver perfil del usuario actual
 *   POST /api/auth/cambiar-password → cambiar contraseña
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ── POST /auth/login ───────────────────────────────────────────────────────
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // ── POST /auth/logout ──────────────────────────────────────────────────────
  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  logout() {
    return this.authService.logout();
  }

  // ── GET /auth/perfil ───────────────────────────────────────────────────────
  @Get('perfil')
  @UseGuards(AuthGuard('jwt'))
  getPerfil(@Request() req: any) {
    return this.authService.getPerfil(req.user.id);
  }

  // ── POST /auth/cambiar-password ────────────────────────────────────────────
  @Post('cambiar-password')
  @UseGuards(AuthGuard('jwt'))
  cambiarPassword(
    @Request() req: any,
    @Body() cambiarPasswordDto: CambiarPasswordDto,
  ) {
    return this.authService.cambiarPassword(
      req.user.id,
      cambiarPasswordDto.password_actual,
      cambiarPasswordDto.password_nuevo,
    );
  }
}