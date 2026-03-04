import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength, IsIn } from 'class-validator';
import { TipoCliente } from '../entities/cliente.entity';

export class CreateClienteAdminDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsNotEmpty()
  identificacion: string;

  @IsString()
  @IsOptional()
  telefono?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  direccion?: string;

  @IsEnum(TipoCliente)
  tipo_cliente: TipoCliente;

  @IsString()
  @IsOptional()
  usuario?: string;

  @IsString()
  @IsOptional()
  @MinLength(6)
  password?: string;

  @IsString()
  @IsOptional()
  placa?: string;

  @IsIn(['AUTO', 'MOTO'])
  @IsOptional()
  tipo_vehiculo?: 'AUTO' | 'MOTO';
}
