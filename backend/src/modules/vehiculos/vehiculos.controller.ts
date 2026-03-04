import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query,
  UseGuards 
} from '@nestjs/common';
import { VehiculosService } from './vehiculos.service';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

/**
 * Controlador de Vehículos
 * 
 * Endpoints para gestión de vehículos
 */
@Controller('api/vehiculos')
@UseGuards(JwtAuthGuard) // Todas las rutas requieren autenticación
export class VehiculosController {
  constructor(private readonly vehiculosService: VehiculosService) {}

  /**
   * POST /api/vehiculos
   * Crear un nuevo vehículo
   */
  @Post()
  async create(@Body() createVehiculoDto: CreateVehiculoDto) {
    return await this.vehiculosService.create(createVehiculoDto);
  }

  /**
   * GET /api/vehiculos
   * Listar vehículos con filtros
   */
  @Get()
  async findAll(@Query() filtros: any) {
    return await this.vehiculosService.findAll(filtros);
  }

  /**
   * GET /api/vehiculos/placa/:placa
   * Buscar vehículo por placa
   */
  @Get('placa/:placa')
  async findByPlaca(@Param('placa') placa: string) {
    return await this.vehiculosService.findByPlaca(placa);
  }

  /**
   * GET /api/vehiculos/:id
   * Obtener vehículo por ID
   */
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return await this.vehiculosService.findOne(id);
  }

  /**
   * PUT /api/vehiculos/:id
   * Actualizar vehículo
   */
  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id') id: number,
    @Body() updateVehiculoDto: UpdateVehiculoDto,
  ) {
    return await this.vehiculosService.update(id, updateVehiculoDto);
  }

  /**
   * DELETE /api/vehiculos/:id
   * Eliminar vehículo
   */
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('id') id: number) {
    await this.vehiculosService.remove(id);
    return { message: 'Vehículo eliminado exitosamente' };
  }
}