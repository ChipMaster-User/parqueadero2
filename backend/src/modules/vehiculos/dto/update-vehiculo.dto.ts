import { PartialType } from '@nestjs/mapped-types';
import { CreateVehiculoDto } from './create-vehiculo.dto';

// PartialType hace que todos los campos sean opcionales
export class UpdateVehiculoDto extends PartialType(CreateVehiculoDto) {}