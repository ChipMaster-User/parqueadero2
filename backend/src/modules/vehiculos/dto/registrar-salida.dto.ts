import { IsString, IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

export class RegistrarSalidaDto {
  @IsString()
  @IsNotEmpty()
  placa: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  valor_pagado?: number;
}