import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './modules/auth/auth.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { VehiculosModule } from './modules/vehiculos/vehiculos.module';
import { ClientesModule } from './modules/clientes/clientes.module';
import { ParqueaderoModule } from './modules/parqueadero/parqueadero.module';
import { CajaModule } from './modules/caja/caja.module';
import { ReportesModule } from './modules/reportes/reportes.module';
import { ConfiguracionModule } from './modules/configuracion/configuracion.module';
import { ImpresionModule } from './modules/impresion/impresion.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: configService.get('NODE_ENV') === 'development',
        timezone: 'America/Bogota',
      }),
    }),

    AuthModule,
    UsuariosModule,
    VehiculosModule,
    ClientesModule,
    ParqueaderoModule,
    CajaModule,
    ReportesModule,
    ConfiguracionModule,
    ImpresionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
