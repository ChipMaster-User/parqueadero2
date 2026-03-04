import { Module } from '@nestjs/common';
import { VehiculosModule } from '../vehiculos/vehiculos.module';
import { ConfiguracionModule } from '../configuracion/configuracion.module';
import { ImpresionController } from './impresion.controller';
import { ImpresionService } from './impresion.service';

@Module({
  imports: [VehiculosModule, ConfiguracionModule],
  controllers: [ImpresionController],
  providers: [ImpresionService],
  exports: [ImpresionService],
})
export class ImpresionModule {}

