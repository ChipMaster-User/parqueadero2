# ⚙️ CONFIGURACIÓN INICIAL Y SCRIPTS DEL PROYECTO

Este archivo contiene toda la configuración necesaria para poner en marcha el backend.

---

## 📁 ARCHIVOS DE CONFIGURACIÓN PRINCIPALES

### 1️⃣ main.ts (Punto de Entrada)
**Archivo:** `src/main.ts`

```typescript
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
```

**Explicación:**
- **ValidationPipe**: Valida automáticamente todos los DTOs
- **CORS**: Permite que el frontend se comunique con el backend
- **Swagger**: Genera documentación interactiva de la API
- **Console logs**: Mensajes bonitos al iniciar el servidor

---

### 2️⃣ app.module.ts (Módulo Principal)
**Archivo:** `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Importar todos los módulos
import { AuthModule } from './modules/auth/auth.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { VehiculosModule } from './modules/vehiculos/vehiculos.module';
import { ClientesModule } from './modules/clientes/clientes.module';
import { ParqueaderoModule } from './modules/parqueadero/parqueadero.module';
import { CajaModule } from './modules/caja/caja.module';
import { ReportesModule } from './modules/reportes/reportes.module';
import { ConfiguracionModule } from './modules/configuracion/configuracion.module';

@Module({
  imports: [
    // ============================================
    // CONFIGURACIÓN DE VARIABLES DE ENTORNO
    // ============================================
    ConfigModule.forRoot({
      isGlobal: true, // Variables disponibles en toda la app
      envFilePath: '.env',
    }),

    // ============================================
    // CONFIGURACIÓN DE BASE DE DATOS
    // ============================================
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
        
        // Auto-carga de entidades
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        
        // Solo en desarrollo - sincroniza automáticamente
        // En producción usar migraciones
        synchronize: configService.get('NODE_ENV') === 'development',
        
        // Logging de queries SQL
        logging: configService.get('NODE_ENV') === 'development',
        
        // Zona horaria
        timezone: 'America/Bogota',
      }),
    }),

    // ============================================
    // MÓDULOS DE LA APLICACIÓN
    // ============================================
    AuthModule,
    UsuariosModule,
    VehiculosModule,
    ClientesModule,
    ParqueaderoModule,
    CajaModule,
    ReportesModule,
    ConfiguracionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

---

### 3️⃣ app.controller.ts y app.service.ts
**Archivo:** `src/app.controller.ts`

```typescript
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * GET /
   * Endpoint raíz para verificar que el servidor está corriendo
   */
  @Get()
  getHello() {
    return this.appService.getInfo();
  }

  /**
   * GET /health
   * Health check endpoint
   */
  @Get('health')
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
```

**Archivo:** `src/app.service.ts`

```typescript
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
        auth: '/api/auth',
        vehiculos: '/api/vehiculos',
        registros: '/api/registros',
        clientes: '/api/clientes',
        caja: '/api/caja',
        reportes: '/api/reportes',
      },
    };
  }
}
```

---

### 4️⃣ Variables de Entorno
**Archivo:** `.env` (crear en la raíz del proyecto)

```env
# ============================================
# CONFIGURACIÓN DE BASE DE DATOS
# ============================================
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password_seguro
DB_DATABASE=parqueadero_db

# ============================================
# CONFIGURACIÓN DE JWT
# ============================================
JWT_SECRET=tu_clave_secreta_muy_segura_cambiar_en_produccion_123456
JWT_EXPIRATION=24h

# ============================================
# CONFIGURACIÓN DE LA APLICACIÓN
# ============================================
NODE_ENV=development
PORT=3000

# ============================================
# CONFIGURACIÓN DEL PARQUEADERO
# ============================================
ESPACIOS_TOTALES_AUTO=30
ESPACIOS_TOTALES_MOTO=20
ESPACIOS_DISCAPACITADOS=2

# ============================================
# CONFIGURACIÓN DE LA EMPRESA
# ============================================
NOMBRE_PARQUEADERO=Parqueadero El Seguro
NIT_EMPRESA=900123456-7
DIRECCION=Calle 123 #45-67
TELEFONO=+57 300 1234567
EMAIL=info@parqueadero.com
```

**Archivo:** `.env.example` (plantilla sin datos sensibles)

```env
# Copiar este archivo a .env y llenar con valores reales

# Base de Datos
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=
DB_DATABASE=parqueadero_db

# JWT
JWT_SECRET=
JWT_EXPIRATION=24h

# Aplicación
NODE_ENV=development
PORT=3000

# Configuración del Parqueadero
ESPACIOS_TOTALES_AUTO=30
ESPACIOS_TOTALES_MOTO=20
ESPACIOS_DISCAPACITADOS=2
```

---

## 🗄️ SCRIPTS DE INICIALIZACIÓN DE BASE DE DATOS

### Script 1: Crear Usuario Administrador
**Archivo:** `src/database/seeds/01-create-admin.seed.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { getRepository } from 'typeorm';
import { Usuario } from '../../modules/usuarios/entities/usuario.entity';
import * as bcrypt from 'bcrypt';

/**
 * Script para crear el usuario administrador inicial
 * 
 * Ejecutar: npx ts-node src/database/seeds/01-create-admin.seed.ts
 */
export async function createAdmin() {
  console.log('🔧 Iniciando creación de usuario admin...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const usuarioRepository = getRepository(Usuario);

  try {
    // Verificar si ya existe
    const existe = await usuarioRepository.findOne({
      where: { username: 'admin' },
    });

    if (existe) {
      console.log('❌ El usuario admin ya existe');
      await app.close();
      return;
    }

    // Crear usuario
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);

    const admin = usuarioRepository.create({
      username: 'admin',
      password: passwordHash,
      nombre: 'Administrador del Sistema',
      email: 'admin@parqueadero.com',
      rol: 'ADMIN',
      activo: true,
    });

    await usuarioRepository.save(admin);

    console.log('✅ Usuario admin creado exitosamente!');
    console.log('');
    console.log('╔══════════════════════════════════════╗');
    console.log('║   CREDENCIALES DE ADMINISTRADOR      ║');
    console.log('╠══════════════════════════════════════╣');
    console.log('║ Username: admin                      ║');
    console.log('║ Password: admin123                   ║');
    console.log('╚══════════════════════════════════════╝');
    console.log('');
    console.log('⚠️  IMPORTANTE: Cambiar esta contraseña en producción');

  } catch (error) {
    console.error('❌ Error al crear admin:', error);
  } finally {
    await app.close();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  createAdmin();
}
```

---

### Script 2: Crear Puestos del Parqueadero
**Archivo:** `src/database/seeds/02-create-puestos.seed.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { getRepository } from 'typeorm';
import { Puesto } from '../../modules/parqueadero/entities/puesto.entity';

/**
 * Script para crear los puestos del parqueadero
 * 
 * Ejecutar: npx ts-node src/database/seeds/02-create-puestos.seed.ts
 */
export async function createPuestos() {
  console.log('🔧 Iniciando creación de puestos...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const puestoRepository = getRepository(Puesto);

  try {
    // Verificar si ya existen puestos
    const count = await puestoRepository.count();
    if (count > 0) {
      console.log('❌ Ya existen puestos creados');
      await app.close();
      return;
    }

    const puestos = [];

    // ============================================
    // PUESTOS PARA MOTOS (M-01 a M-20)
    // ============================================
    console.log('📋 Creando puestos para motos...');
    for (let i = 1; i <= 20; i++) {
      puestos.push(
        puestoRepository.create({
          numero: `M-${i.toString().padStart(2, '0')}`,
          tipo: 'MOTO',
          estado: 'DISPONIBLE',
          ubicacion: 'Sector A - Motos',
        })
      );
    }

    // ============================================
    // PUESTOS PARA AUTOS (A-01 a A-30)
    // ============================================
    console.log('📋 Creando puestos para autos...');
    for (let i = 1; i <= 30; i++) {
      puestos.push(
        puestoRepository.create({
          numero: `A-${i.toString().padStart(2, '0')}`,
          tipo: 'AUTO',
          estado: 'DISPONIBLE',
          ubicacion: 'Sector B - Autos',
        })
      );
    }

    // ============================================
    // PUESTOS PARA DISCAPACITADOS (D-01 a D-02)
    // ============================================
    console.log('📋 Creando puestos para discapacitados...');
    for (let i = 1; i <= 2; i++) {
      puestos.push(
        puestoRepository.create({
          numero: `D-${i.toString().padStart(2, '0')}`,
          tipo: 'DISCAPACITADOS',
          estado: 'DISPONIBLE',
          ubicacion: 'Sector C - Preferencial',
        })
      );
    }

    // Guardar todos
    await puestoRepository.save(puestos);

    console.log('✅ Puestos creados exitosamente!');
    console.log('');
    console.log(`📊 Total de puestos: ${puestos.length}`);
    console.log(`   - Motos: 20`);
    console.log(`   - Autos: 30`);
    console.log(`   - Discapacitados: 2`);
    console.log('');

  } catch (error) {
    console.error('❌ Error al crear puestos:', error);
  } finally {
    await app.close();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  createPuestos();
}
```

---

### Script 3: Crear Tarifas Iniciales
**Archivo:** `src/database/seeds/03-create-tarifas.seed.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { getRepository } from 'typeorm';
import { Tarifa } from '../../modules/parqueadero/entities/tarifa.entity';

/**
 * Script para crear las tarifas del parqueadero
 * 
 * Ejecutar: npx ts-node src/database/seeds/03-create-tarifas.seed.ts
 */
export async function createTarifas() {
  console.log('🔧 Iniciando creación de tarifas...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const tarifaRepository = getRepository(Tarifa);

  try {
    // Verificar si ya existen tarifas
    const count = await tarifaRepository.count();
    if (count > 0) {
      console.log('❌ Ya existen tarifas creadas');
      await app.close();
      return;
    }

    const tarifas = [
      // ============================================
      // TARIFAS POR HORA
      // ============================================
      {
        tipo_vehiculo: 'MOTO',
        tipo_tarifa: 'HORA',
        valor: 2000,
        tiempo_minimo: 60,
        activa: true,
      },
      {
        tipo_vehiculo: 'AUTO',
        tipo_tarifa: 'HORA',
        valor: 3000,
        tiempo_minimo: 60,
        activa: true,
      },
      {
        tipo_vehiculo: 'CAMIONETA',
        tipo_tarifa: 'HORA',
        valor: 4000,
        tiempo_minimo: 60,
        activa: true,
      },

      // ============================================
      // TARIFAS POR DÍA
      // ============================================
      {
        tipo_vehiculo: 'MOTO',
        tipo_tarifa: 'DIA',
        valor: 15000,
        tiempo_minimo: null,
        activa: true,
      },
      {
        tipo_vehiculo: 'AUTO',
        tipo_tarifa: 'DIA',
        valor: 25000,
        tiempo_minimo: null,
        activa: true,
      },
      {
        tipo_vehiculo: 'CAMIONETA',
        tipo_tarifa: 'DIA',
        valor: 30000,
        tiempo_minimo: null,
        activa: true,
      },

      // ============================================
      // TARIFAS MENSUALES
      // ============================================
      {
        tipo_vehiculo: 'MOTO',
        tipo_tarifa: 'MENSUAL',
        valor: 200000,
        tiempo_minimo: null,
        activa: true,
      },
      {
        tipo_vehiculo: 'AUTO',
        tipo_tarifa: 'MENSUAL',
        valor: 300000,
        tiempo_minimo: null,
        activa: true,
      },
      {
        tipo_vehiculo: 'CAMIONETA',
        tipo_tarifa: 'MENSUAL',
        valor: 350000,
        tiempo_minimo: null,
        activa: true,
      },

      // ============================================
      // TARIFAS QUINCENALES
      // ============================================
      {
        tipo_vehiculo: 'MOTO',
        tipo_tarifa: 'QUINCENAL',
        valor: 110000,
        tiempo_minimo: null,
        activa: true,
      },
      {
        tipo_vehiculo: 'AUTO',
        tipo_tarifa: 'QUINCENAL',
        valor: 160000,
        tiempo_minimo: null,
        activa: true,
      },
      {
        tipo_vehiculo: 'CAMIONETA',
        tipo_tarifa: 'QUINCENAL',
        valor: 190000,
        tiempo_minimo: null,
        activa: true,
      },
    ];

    // Crear y guardar
    const tarifasCreadas = tarifas.map(t => tarifaRepository.create(t));
    await tarifaRepository.save(tarifasCreadas);

    console.log('✅ Tarifas creadas exitosamente!');
    console.log('');
    console.log('📊 Tarifas configuradas:');
    console.log('   POR HORA:');
    console.log('   - Moto: $2.000');
    console.log('   - Auto: $3.000');
    console.log('   - Camioneta: $4.000');
    console.log('');
    console.log('   POR DÍA:');
    console.log('   - Moto: $15.000');
    console.log('   - Auto: $25.000');
    console.log('   - Camioneta: $30.000');
    console.log('');
    console.log('   MENSUAL:');
    console.log('   - Moto: $200.000');
    console.log('   - Auto: $300.000');
    console.log('   - Camioneta: $350.000');
    console.log('');

  } catch (error) {
    console.error('❌ Error al crear tarifas:', error);
  } finally {
    await app.close();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  createTarifas();
}
```

---

### Script 4: Ejecutar Todos los Seeds
**Archivo:** `src/database/seeds/run-all-seeds.ts`

```typescript
import { createAdmin } from './01-create-admin.seed';
import { createPuestos } from './02-create-puestos.seed';
import { createTarifas } from './03-create-tarifas.seed';

/**
 * Script maestro que ejecuta todos los seeds en orden
 * 
 * Ejecutar: npm run seed
 */
async function runAllSeeds() {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║                                                      ║');
  console.log('║   🌱 INICIALIZANDO BASE DE DATOS                    ║');
  console.log('║                                                      ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');

  try {
    await createAdmin();
    console.log('');
    
    await createPuestos();
    console.log('');
    
    await createTarifas();
    console.log('');

    console.log('╔══════════════════════════════════════════════════════╗');
    console.log('║                                                      ║');
    console.log('║   ✅ BASE DE DATOS INICIALIZADA EXITOSAMENTE        ║');
    console.log('║                                                      ║');
    console.log('╚══════════════════════════════════════════════════════╝');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error ejecutando seeds:', error);
    process.exit(1);
  }
}

runAllSeeds();
```

---

## 📝 SCRIPTS EN package.json

Actualizar **package.json** para incluir scripts útiles:

```json
{
  "scripts": {
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    
    "seed": "ts-node src/database/seeds/run-all-seeds.ts",
    "seed:admin": "ts-node src/database/seeds/01-create-admin.seed.ts",
    "seed:puestos": "ts-node src/database/seeds/02-create-puestos.seed.ts",
    "seed:tarifas": "ts-node src/database/seeds/03-create-tarifas.seed.ts",
    
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  }
}
```

---

## 🚀 PASOS PARA INICIAR EL PROYECTO

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Crear Base de Datos PostgreSQL

```bash
# Entrar a PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE parqueadero_db;

# Salir
\q
```

### 3. Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env con tus datos
nano .env
```

### 4. Inicializar Base de Datos

```bash
# Ejecutar todos los seeds
npm run seed
```

### 5. Iniciar Servidor

```bash
# Modo desarrollo (con hot-reload)
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

### 6. Verificar que Todo Funciona

```bash
# Abrir en el navegador
http://localhost:3000

# Documentación de la API
http://localhost:3000/api/docs

# Probar login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

---

## ✅ CHECKLIST DE CONFIGURACIÓN

- [ ] Instalar Node.js (v18 o superior)
- [ ] Instalar PostgreSQL
- [ ] Clonar/crear proyecto
- [ ] Instalar dependencias con `npm install`
- [ ] Crear base de datos
- [ ] Configurar archivo `.env`
- [ ] Ejecutar seeds con `npm run seed`
- [ ] Iniciar servidor con `npm run start:dev`
- [ ] Verificar http://localhost:3000
- [ ] Revisar Swagger en http://localhost:3000/api/docs
- [ ] Probar login con admin/admin123

---

**Siguiente paso:** Implementar el frontend con Vue 3 y Vuetify.
