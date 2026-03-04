import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength, IsIn } from 'class-validator';
import { TipoCliente } from '../entities/cliente.entity';

export class CreateClientePublicoDto {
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
  @IsNotEmpty()
  usuario: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  placa: string;

  @IsIn(['AUTO', 'MOTO'])
  tipo_vehiculo: 'AUTO' | 'MOTO';
}
