import { IsString, IsNotEmpty } from 'class-validator';

export class CalcularTarifaDto {
  @IsString()
  @IsNotEmpty()
  placa: string;
}