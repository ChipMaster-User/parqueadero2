import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { VehiculosController } from './vehiculos.controller';
import { VehiculosService } from './vehiculos.service';
import { RegistrosController } from './registros.controller';
import { RegistrosService } from './registros.service';

import { Vehiculo } from './entities/vehiculo.entity';
import { Registro } from './entities/registro-vehiculo.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Suscripcion } from '../clientes/entities/suscripcion.entity';
import { Puesto } from '../parqueadero/entities/puesto.entity';
import { Tarifa } from '../parqueadero/entities/tarifa.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Vehiculo,
      Registro,
      Cliente,
      Suscripcion,
      Puesto,
      Tarifa,
      Usuario,
    ]),
  ],
  controllers: [VehiculosController, RegistrosController],
  providers: [VehiculosService, RegistrosService],
  exports: [VehiculosService, RegistrosService],
})
export class VehiculosModule {}
