import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class RegistrarIngresoDto {
  @IsString()
  @IsNotEmpty()
  placa: string;

  @IsIn(['AUTO', 'MOTO'])
  tipo_vehiculo: 'AUTO' | 'MOTO';

  @IsString()
  observaciones?: string;
}
