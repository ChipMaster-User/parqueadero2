import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ImpresionService, PerfilImpresion } from './impresion.service';
import { ImprimirFacturaDto } from './dto/imprimir-factura.dto';

@Controller('api/impresion')
@UseGuards(JwtAuthGuard)
export class ImpresionController {
  constructor(private readonly impresionService: ImpresionService) {}

  @Get('impresoras')
  async listarImpresoras() {
    return this.impresionService.listarImpresoras();
  }

  @Get('factura/:ticketNumero')
  async obtenerFactura(@Param('ticketNumero') ticketNumero: string) {
    return this.impresionService.obtenerFactura(ticketNumero);
  }

  @Post('factura/:ticketNumero/imprimir')
  async imprimirFactura(
    @Param('ticketNumero') ticketNumero: string,
    @Body() dto: ImprimirFacturaDto,
  ) {
    return this.impresionService.imprimirFactura(
      ticketNumero,
      dto.impresora,
      (dto.perfil as PerfilImpresion) || PerfilImpresion.ESTANDAR,
    );
  }
}
