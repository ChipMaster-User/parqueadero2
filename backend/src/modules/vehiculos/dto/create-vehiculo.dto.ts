import { 
  IsString, 
  IsNotEmpty, 
  IsIn, 
  IsOptional, 
  Length 
} from 'class-validator';

export class CreateVehiculoDto {
  @IsString()
  @IsNotEmpty({ message: 'La placa es requerida' })
  @Length(5, 10, { message: 'La placa debe tener entre 5 y 10 caracteres' })
  placa: string;

  @IsIn(['AUTO', 'MOTO'], {
    message: 'El tipo debe ser AUTO o MOTO',
  })
  tipo: 'AUTO' | 'MOTO';

  @IsOptional()
  @IsString()
  marca?: string;

  @IsOptional()
  @IsString()
  modelo?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  propietario?: string;

  @IsOptional()
  @IsString()
  observaciones?: string;
}
