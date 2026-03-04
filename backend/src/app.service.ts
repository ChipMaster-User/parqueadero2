import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      app: 'Sistema de Parqueadero Inteligente',
      version: '1.0.0',
      description: 'API REST para gestión de parqueadero con reconocimiento de placas',
      endpoints: {
        documentacion: '/api/docs',
        health: '/health',
        auth: '/auth',
        vehiculos: '/api/vehiculos',
        registros: '/api/registros',
        clientes: '/api/clientes',
        caja: '/api/caja',
        reportes: '/api/reportes',
        impresion: '/api/impresion',
      },
    };
  }
}
