import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const PERFILES_IMPRESION = ['ESTANDAR', 'EPSON_TM_T20'] as const;
export type PerfilImpresionDto = (typeof PERFILES_IMPRESION)[number];

export class ImprimirFacturaDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  impresora?: string;

  @IsOptional()
  @IsString()
  @IsIn(PERFILES_IMPRESION)
  perfil?: PerfilImpresionDto;
}
