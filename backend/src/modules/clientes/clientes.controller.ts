import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ClientesService } from './clientes.service';
import { CreateClientePublicoDto } from './dto/create-cliente-publico.dto';
import { CreateClienteAdminDto } from './dto/create-cliente-admin.dto';

@Controller('api/clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Post('registro')
  async registroPublico(@Body() dto: CreateClientePublicoDto) {
    return this.clientesService.createPublic(dto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async findAll() {
    return this.clientesService.findAll();
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  async createAdmin(@Body() dto: CreateClienteAdminDto) {
    return this.clientesService.createAdmin(dto);
  }
}
