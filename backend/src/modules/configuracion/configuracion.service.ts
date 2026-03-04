import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsString, IsNotEmpty, IsEmail, IsOptional, IsBoolean } from 'class-validator';
import { Configuracion } from './entities/configuracion.entity';
import { ConfigService } from '@nestjs/config';

export class UpdateConfiguracionDto {
  @IsString()
  @IsNotEmpty()
  nombre_parqueadero: string;

  @IsString()
  @IsOptional()
  logo?: string; // Base64

  @IsString()
  @IsOptional()
  nit?: string;

  @IsString()
  @IsOptional()
  direccion?: string;

  @IsString()
  @IsOptional()
  telefono?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  moneda?: string;

  @IsString()
  @IsOptional()
  mensaje_ticket?: string;

  @IsBoolean()
  @IsOptional()
  imprimir_logo_ticket?: boolean;
}

@Injectable()
export class ConfiguracionService {
  constructor(
    @InjectRepository(Configuracion)
    private readonly configuracionRepository: Repository<Configuracion>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Obtener la configuración actual del sistema
   * Si no existe, crea una configuración por defecto
   */
  async getConfiguracion(): Promise<Configuracion> {
    const defaults: Partial<Configuracion> = {
      nombre_parqueadero:
        this.configService.get<string>('NOMBRE_PARQUEADERO') || 'Sistema de Parqueadero',
      nit: this.configService.get<string>('NIT_EMPRESA') || undefined,
      direccion: this.configService.get<string>('DIRECCION') || undefined,
      telefono: this.configService.get<string>('TELEFONO') || undefined,
      email: this.configService.get<string>('EMAIL') || undefined,
      moneda: this.configService.get<string>('MONEDA') || 'COP',
      imprimir_logo_ticket: true,
    };

    let config = await this.configuracionRepository.findOne({
      where: {},
      order: { id: 'DESC' },
    });

    // Si no existe configuración, crear una por defecto
    if (!config) {
      config = this.configuracionRepository.create({
        ...defaults,
      });
      await this.configuracionRepository.save(config);
      return config;
    }

    // Rellenar valores faltantes con defaults del .env
    let changed = false;
    (Object.keys(defaults) as Array<keyof typeof defaults>).forEach((key) => {
      const value = defaults[key];
      const current = (config as any)[key];
      const missing = current == null || current === '';
      if (value !== null && value !== undefined && missing) {
        (config as any)[key] = value;
        changed = true;
      }
    });
    if (changed) {
      config = await this.configuracionRepository.save(config);
    }

    return config;
  }

  /**
   * Actualizar la configuración del sistema
   */
  async updateConfiguracion(dto: UpdateConfiguracionDto): Promise<Configuracion> {
    let config = await this.configuracionRepository.findOne({
      where: {},
      order: { id: 'DESC' },
    });

    if (!config) {
      // Si no existe, crear nueva
      config = this.configuracionRepository.create(dto);
    } else {
      // Si existe, actualizar
      Object.assign(config, dto);
    }

    return this.configuracionRepository.save(config);
  }

  /**
   * Actualizar solo el logo
   */
  async updateLogo(logoBase64: string): Promise<Configuracion> {
    let config = await this.getConfiguracion();
    config.logo = logoBase64;
    return this.configuracionRepository.save(config);
  }

  /**
   * Eliminar el logo
   */
  async deleteLogo(): Promise<Configuracion> {
    let config = await this.getConfiguracion();
    config.logo = null;
    return this.configuracionRepository.save(config);
  }
}
