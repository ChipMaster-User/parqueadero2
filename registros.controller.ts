import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  RegistrosService,
  RegistrarIngresoDto,
  CalcularTarifaDto,
  RegistrarSalidaDto
} from './registros.service';

@Controller('api/registros')
@UseGuards(AuthGuard('jwt'))
export class RegistrosController {
  constructor(private readonly registrosService: RegistrosService) {}

  // ==========================================
  // ENDPOINTS DE INGRESO
  // ==========================================

  /**
   * POST /api/registros/ingreso
   * Registrar el ingreso de un vehículo
   */
  @Post('ingreso')
  async registrarIngreso(
    @Body() dto: RegistrarIngresoDto,
    @Request() req: any
  ) {
    const usuarioId = req.user?.sub || 1;
    return this.registrosService.registrarIngreso(dto, usuarioId);
  }

  /**
   * GET /api/registros/activos
   * Obtener vehículos actualmente en el parqueadero
   */
  @Get('activos')
  async obtenerRegistrosActivos() {
    return this.registrosService.obtenerRegistrosActivos();
  }

  /**
   * GET /api/registros
   * Obtener todos los registros (con filtros opcionales)
   */
  @Get()
  async obtenerTodos(@Query() filtros: any) {
    return this.registrosService.obtenerTodos(filtros);
  }

  /**
   * GET /api/registros/estadisticas/hoy
   * Obtener estadísticas del día actual
   */
  @Get('estadisticas/hoy')
  async obtenerEstadisticasHoy() {
    return this.registrosService.obtenerEstadisticasHoy();
  }

  // ==========================================
  // ENDPOINTS DE SALIDA
  // ==========================================

  /**
   * POST /api/registros/calcular-tarifa
   * Calcular el valor a pagar antes de registrar la salida
   */
  @Post('calcular-tarifa')
  async calcularTarifa(@Body() dto: CalcularTarifaDto) {
    return this.registrosService.calcularTarifa(dto);
  }

  /**
   * POST /api/registros/salida
   * Registrar la salida de un vehículo
   */
  @Post('salida')
  async registrarSalida(
    @Body() dto: RegistrarSalidaDto,
    @Request() req: any
  ) {
    const usuarioId = req.user?.sub || 1;
    return this.registrosService.registrarSalida(dto, usuarioId);
  }
}
