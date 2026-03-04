import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario, RolUsuario } from './entities/usuario.entity';
import { IsString, IsNotEmpty, IsEmail, IsEnum, IsOptional, IsBoolean, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsEnum(RolUsuario)
  rol: RolUsuario;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  async findAll(): Promise<Usuario[]> {
    return this.usuarioRepository.find({
      select: ['id', 'username', 'nombre', 'email', 'rol', 'activo', 'creado_en'],
      order: { creado_en: 'DESC' }
    });
  }

  async findOne(id: number): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  async create(dto: CreateUsuarioDto): Promise<Usuario> {
    const existe = await this.usuarioRepository.findOne({
      where: { username: dto.username }
    });

    if (existe) throw new BadRequestException('El username ya existe');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const usuario = this.usuarioRepository.create({
      ...dto,
      password: passwordHash,
      activo: dto.activo !== undefined ? dto.activo : true
    });

    return this.usuarioRepository.save(usuario);
  }

  async update(id: number, dto: Partial<CreateUsuarioDto>): Promise<Usuario> {
    const usuario = await this.findOne(id);

    if (dto.username && dto.username !== usuario.username) {
      const existe = await this.usuarioRepository.findOne({
        where: { username: dto.username }
      });
      if (existe) throw new BadRequestException('El username ya existe');
    }

    if (dto.password) {
      const salt = await bcrypt.genSalt(10);
      dto.password = await bcrypt.hash(dto.password, salt);
    }

    Object.assign(usuario, dto);
    return this.usuarioRepository.save(usuario);
  }

  async remove(id: number): Promise<void> {
    const usuario = await this.findOne(id);
    await this.usuarioRepository.remove(usuario);
  }
}