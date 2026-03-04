import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query,
  UseGuards,
  Request 
} from '@nestjs/common';
import { RegistrosService } from './registros.service';
import { RegistrarIngresoDto } from './dto/registrar-ingreso.dto';
import { RegistrarSalidaDto } from './dto/registrar-salida.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controlador de Registros
 * 
 * Endpoints para ingreso/salida de vehículos
 */
@Controller('api/registros')
@UseGuards(JwtAuthGuard)
export class RegistrosController {
  constructor(private readonly registrosService: RegistrosService) {}

  /**
   * POST /api/registros/ingreso
   * Registrar ingreso de vehículo
   */
  @Post('ingreso')
  async registrarIngreso(
    @Body() dto: RegistrarIngresoDto,
    @Request() req,
  ) {
    return await this.registrosService.registrarIngreso(dto, req.user.id);
  }

  /**
   * POST /api/registros/salida
   * Registrar salida de vehículo
   */
  @Post('salida')
  async registrarSalida(
    @Body() dto: RegistrarSalidaDto,
    @Request() req,
  ) {
    return await this.registrosService.registrarSalida(dto, req.user.id);
  }

  /**
   * POST /api/registros/calcular-tarifa
   * Calcular tarifa de un vehículo activo
   */
  @Post('calcular-tarifa')
  async calcularTarifa(@Body() dto: RegistrarSalidaDto) {
    return await this.registrosService.calcularTarifa({ placa: dto.placa });
  }

  /**
   * GET /api/registros/activos
   * Listar vehículos activos (dentro del parqueadero)
   */
  @Get('activos')
  async listarActivos() {
    return await this.registrosService.listarActivos();
  }

  /**
   * GET /api/registros/ticket/:numero
   * Buscar registro por número de ticket
   */
  @Get('ticket/:numero')
  async buscarPorTicket(@Param('numero') numero: string) {
    return await this.registrosService.buscarPorTicket(numero);
  }

  /**
   * GET /api/registros/historial
   * Historial de registros con filtros
   */
  @Get('historial')
  async historial(@Query() filtros: any) {
    return await this.registrosService.historial(filtros);
  }

  /**
   * GET /api/registros/estadisticas/hoy
   * Estadísticas del día actual
   */
  @Get('estadisticas/hoy')
  async estadisticasDelDia() {
    return await this.registrosService.estadisticasDelDia();
  }
}
