import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfiguracionService, UpdateConfiguracionDto } from './configuracion.service';

@Controller('api/configuracion')
@UseGuards(AuthGuard('jwt'))
export class ConfiguracionController {
  constructor(private readonly configuracionService: ConfiguracionService) {}

  /**
   * GET /api/configuracion
   * Obtener la configuración actual del sistema
   */
  @Get()
  async getConfiguracion() {
    return this.configuracionService.getConfiguracion();
  }

  /**
   * PUT /api/configuracion
   * Actualizar la configuración del sistema
   */
  @Put()
  async updateConfiguracion(@Body() dto: UpdateConfiguracionDto) {
    return this.configuracionService.updateConfiguracion(dto);
  }

  /**
   * POST /api/configuracion/logo
   * Subir logo (recibe base64 en el body)
   */
  @Post('logo')
  async updateLogo(@Body() body: { logo: string }) {
    if (!body.logo) {
      throw new BadRequestException('El logo es requerido');
    }

    // Validar que sea base64 válido
    if (!body.logo.startsWith('data:image/')) {
      throw new BadRequestException('El formato del logo no es válido');
    }

    return this.configuracionService.updateLogo(body.logo);
  }

  /**
   * DELETE /api/configuracion/logo
   * Eliminar el logo
   */
  @Delete('logo')
  async deleteLogo() {
    return this.configuracionService.deleteLogo();
  }
}