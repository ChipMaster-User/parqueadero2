import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

/**
 * Función principal que inicia la aplicación
 */
async function bootstrap() {
  // Crear aplicación NestJS
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // ============================================
  // CONFIGURACIÓN GLOBAL DE VALIDACIÓN
  // ============================================
  app.useGlobalPipes(
    new ValidationPipe({
      // Elimina propiedades que no están en el DTO
      whitelist: true,
      
      // Lanza error si hay propiedades no permitidas
      forbidNonWhitelisted: true,
      
      // Transforma los payloads a instancias de DTO
      transform: true,
      
      // Transforma tipos primitivos (ej: '1' → 1)
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ============================================
  // CONFIGURACIÓN DE CORS
  // ============================================
  app.enableCors({
    origin: [
      'http://localhost:5173', // Vue dev server
      'http://localhost:3000', // En caso de usar otro puerto
      'http://localhost:4173', // Vue preview
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // ============================================
  // CONFIGURACIÓN DE SWAGGER (DOCUMENTACIÓN API)
  // ============================================
  const config = new DocumentBuilder()
    .setTitle('API Parqueadero Inteligente')
    .setDescription(
      'API REST para sistema de gestión de parqueadero con reconocimiento de placas'
    )
    .setVersion('1.0')
    .addTag('Auth', 'Autenticación y autorización')
    .addTag('Usuarios', 'Gestión de usuarios')
    .addTag('Vehículos', 'Gestión de vehículos')
    .addTag('Registros', 'Ingresos y salidas')
    .addTag('Clientes', 'Gestión de clientes')
    .addTag('Caja', 'Control de caja y turnos')
    .addTag('Reportes', 'Generación de reportes')
    .addTag('Configuración', 'Configuración del sistema')
    .addBearerAuth() // Habilita autenticación JWT en Swagger
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // ============================================
  // INICIAR SERVIDOR
  // ============================================
  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║                                                      ║');
  console.log('║   🚗 SISTEMA DE PARQUEADERO INTELIGENTE 🚗          ║');
  console.log('║                                                      ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Servidor corriendo en: http://localhost:${port}`);
  console.log(`📚 Documentación API: http://localhost:${port}/api/docs`);
  console.log(`🗄️  Base de datos: ${process.env.DB_DATABASE}@${process.env.DB_HOST}`);
  console.log('');
  console.log('Presiona CTRL+C para detener el servidor');
  console.log('');
}

bootstrap();