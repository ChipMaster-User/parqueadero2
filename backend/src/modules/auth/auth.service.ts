import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    const usuario = await this.usuarioRepository.findOne({ where: { username } });
    if (!usuario) throw new UnauthorizedException('Credenciales inválidas');
    if (!usuario.activo) throw new UnauthorizedException('Usuario inactivo');

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) throw new UnauthorizedException('Credenciales inválidas');

    const payload = { sub: usuario.id, username: usuario.username, rol: usuario.rol };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: usuario.id,
        username: usuario.username,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }

  // ── LOGOUT ─────────────────────────────────────────────────────────────────
  logout(): { message: string } {
    // JWT es stateless: el logout real lo hace el frontend eliminando el token.
    return { message: 'Sesión cerrada exitosamente' };
  }

  // ── PERFIL ─────────────────────────────────────────────────────────────────
  async getPerfil(userId: number): Promise<Partial<Usuario>> {
    const usuario = await this.usuarioRepository.findOne({ where: { id: userId } });
    if (!usuario) throw new UnauthorizedException('Usuario no encontrado');
    const { password: _pw, ...perfil } = usuario;
    return perfil;
  }

  // ── CAMBIAR CONTRASEÑA ─────────────────────────────────────────────────────
  /**
   * ✅ FIX: acepta los 3 argumentos separados que el controller envía:
   *    cambiarPassword(userId, passwordActual, passwordNuevo)
   *
   * El controller en la línea 69 llamaba:
   *    this.authService.cambiarPassword(
   *      userId,
   *      cambiarPasswordDto.password_actual,
   *      cambiarPasswordDto.password_nuevo   ← argumento 3
   *    )
   *
   * El error "Expected 2 arguments, but got 3" se debía a que la firma
   * anterior era cambiarPassword(userId, dto) — solo 2 parámetros.
   */
  async cambiarPassword(
    userId: number,
    passwordActual: string,
    passwordNuevo: string,
  ): Promise<{ message: string }> {
    const usuario = await this.usuarioRepository.findOne({ where: { id: userId } });
    if (!usuario) throw new BadRequestException('Usuario no encontrado');

    const esValido = await bcrypt.compare(passwordActual, usuario.password);
    if (!esValido) throw new BadRequestException('La contraseña actual es incorrecta');

    if (passwordNuevo.length < 6) {
      throw new BadRequestException('La nueva contraseña debe tener al menos 6 caracteres');
    }

    const salt = await bcrypt.genSalt(10);
    usuario.password = await bcrypt.hash(passwordNuevo, salt);
    await this.usuarioRepository.save(usuario);

    return { message: 'Contraseña actualizada exitosamente' };
  }
}