# 🚗 MÓDULO DE VEHÍCULOS Y REGISTROS - IMPLEMENTACIÓN COMPLETA

Este módulo es el **corazón del sistema**. Gestiona todo el flujo de entrada y salida de vehículos.

---

## 📚 CONCEPTOS CLAVE

### ¿Qué hace este módulo?

1. **Registrar vehículos nuevos** (guardar placa, tipo, etc.)
2. **Registrar INGRESO** (cuando un vehículo entra al parqueadero)
3. **Registrar SALIDA** (cuando sale y calcular cuánto pagar)
4. **Buscar vehículos** por placa o ticket
5. **Listar vehículos activos** (los que están dentro ahora)
6. **Ver historial** de un vehículo

---

## 📁 ESTRUCTURA DEL MÓDULO

```
src/modules/vehiculos/
├── vehiculos.module.ts
├── vehiculos.controller.ts
├── vehiculos.service.ts
├── registros.controller.ts
├── registros.service.ts
├── entities/
│   ├── vehiculo.entity.ts
│   └── registro-vehiculo.entity.ts
└── dto/
    ├── create-vehiculo.dto.ts
    ├── registrar-ingreso.dto.ts
    ├── registrar-salida.dto.ts
    └── buscar-vehiculo.dto.ts
```

---

## 1️⃣ MÓDULO PRINCIPAL
**Archivo:** `src/modules/vehiculos/vehiculos.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { VehiculosController } from './vehiculos.controller';
import { VehiculosService } from './vehiculos.service';
import { RegistrosController } from './registros.controller';
import { RegistrosService } from './registros.service';

import { Vehiculo } from './entities/vehiculo.entity';
import { Registro } from './entities/registro-vehiculo.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Puesto } from '../parqueadero/entities/puesto.entity';
import { Tarifa } from '../parqueadero/entities/tarifa.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Vehiculo,
      Registro,
      Cliente,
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
```

---

## 2️⃣ SERVICIO DE VEHÍCULOS
**Archivo:** `src/modules/vehiculos/vehiculos.service.ts`

```typescript
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Vehiculo } from './entities/vehiculo.entity';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';

/**
 * Servicio de Vehículos
 * 
 * Gestiona el CRUD de vehículos
 */
@Injectable()
export class VehiculosService {
  constructor(
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,
  ) {}

  /**
   * CREAR un nuevo vehículo
   */
  async create(createVehiculoDto: CreateVehiculoDto): Promise<Vehiculo> {
    // Validar que la placa no exista
    const placaExiste = await this.vehiculoRepository.findOne({
      where: { placa: createVehiculoDto.placa.toUpperCase() },
    });

    if (placaExiste) {
      throw new BadRequestException('La placa ya está registrada');
    }

    // Crear vehículo
    const vehiculo = this.vehiculoRepository.create({
      ...createVehiculoDto,
      placa: createVehiculoDto.placa.toUpperCase(), // Siempre en mayúsculas
    });

    return await this.vehiculoRepository.save(vehiculo);
  }

  /**
   * BUSCAR vehículo por placa
   */
  async findByPlaca(placa: string): Promise<Vehiculo> {
    const vehiculo = await this.vehiculoRepository.findOne({
      where: { placa: placa.toUpperCase() },
      relations: ['registros'], // Incluir registros relacionados
    });

    if (!vehiculo) {
      throw new NotFoundException(`Vehículo con placa ${placa} no encontrado`);
    }

    return vehiculo;
  }

  /**
   * BUSCAR vehículo por ID
   */
  async findOne(id: number): Promise<Vehiculo> {
    const vehiculo = await this.vehiculoRepository.findOne({
      where: { id },
      relations: ['registros'],
    });

    if (!vehiculo) {
      throw new NotFoundException(`Vehículo con ID ${id} no encontrado`);
    }

    return vehiculo;
  }

  /**
   * LISTAR todos los vehículos con filtros
   */
  async findAll(filtros?: any): Promise<Vehiculo[]> {
    const where: any = {};

    // Filtrar por tipo
    if (filtros?.tipo) {
      where.tipo = filtros.tipo;
    }

    // Buscar por placa parcial
    if (filtros?.placa) {
      where.placa = Like(`%${filtros.placa.toUpperCase()}%`);
    }

    const vehiculos = await this.vehiculoRepository.find({
      where,
      order: { creado_en: 'DESC' },
      take: filtros?.limit || 100,
      skip: filtros?.offset || 0,
    });

    return vehiculos;
  }

  /**
   * ACTUALIZAR información del vehículo
   */
  async update(id: number, updateVehiculoDto: UpdateVehiculoDto): Promise<Vehiculo> {
    const vehiculo = await this.findOne(id);

    // Si cambia la placa, validar que no exista
    if (updateVehiculoDto.placa && updateVehiculoDto.placa !== vehiculo.placa) {
      const placaExiste = await this.vehiculoRepository.findOne({
        where: { placa: updateVehiculoDto.placa.toUpperCase() },
      });

      if (placaExiste) {
        throw new BadRequestException('La nueva placa ya está registrada');
      }

      updateVehiculoDto.placa = updateVehiculoDto.placa.toUpperCase();
    }

    Object.assign(vehiculo, updateVehiculoDto);
    return await this.vehiculoRepository.save(vehiculo);
  }

  /**
   * ELIMINAR vehículo (soft delete recomendado)
   */
  async remove(id: number): Promise<void> {
    const vehiculo = await this.findOne(id);
    await this.vehiculoRepository.remove(vehiculo);
  }

  /**
   * OBTENER O CREAR vehículo
   * 
   * Si la placa existe, la retorna. Si no, crea un nuevo vehículo.
   * Útil para el registro rápido de ingreso.
   */
  async getOrCreate(placa: string, tipo: string): Promise<Vehiculo> {
    let vehiculo = await this.vehiculoRepository.findOne({
      where: { placa: placa.toUpperCase() },
    });

    if (!vehiculo) {
      vehiculo = this.vehiculoRepository.create({
        placa: placa.toUpperCase(),
        tipo,
      });
      vehiculo = await this.vehiculoRepository.save(vehiculo);
    }

    return vehiculo;
  }
}
```

---

## 3️⃣ SERVICIO DE REGISTROS
**Archivo:** `src/modules/vehiculos/registros.service.ts`

```typescript
import { 
  Injectable, 
  BadRequestException, 
  NotFoundException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Registro } from './entities/registro-vehiculo.entity';
import { Vehiculo } from './entities/vehiculo.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Puesto } from '../parqueadero/entities/puesto.entity';
import { Tarifa } from '../parqueadero/entities/tarifa.entity';
import { RegistrarIngresoDto } from './dto/registrar-ingreso.dto';
import { RegistrarSalidaDto } from './dto/registrar-salida.dto';

/**
 * Servicio de Registros
 * 
 * Gestiona el ingreso y salida de vehículos del parqueadero
 */
@Injectable()
export class RegistrosService {
  constructor(
    @InjectRepository(Registro)
    private readonly registroRepository: Repository<Registro>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Puesto)
    private readonly puestoRepository: Repository<Puesto>,
    @InjectRepository(Tarifa)
    private readonly tarifaRepository: Repository<Tarifa>,
  ) {}

  /**
   * REGISTRAR INGRESO de vehículo
   * 
   * Pasos:
   * 1. Verificar que el vehículo no esté dentro
   * 2. Verificar espacios disponibles
   * 3. Buscar/crear vehículo
   * 4. Asignar puesto
   * 5. Crear registro de ingreso
   * 6. Generar ticket
   */
  async registrarIngreso(
    dto: RegistrarIngresoDto,
    usuarioId: number,
  ): Promise<Registro> {
    // 1. Verificar que el vehículo no esté adentro
    const vehiculoAdentro = await this.registroRepository.findOne({
      where: {
        vehiculo: { placa: dto.placa.toUpperCase() },
        estado: 'ACTIVO',
      },
    });

    if (vehiculoAdentro) {
      throw new BadRequestException(
        `El vehículo con placa ${dto.placa} ya está dentro del parqueadero`
      );
    }

    // 2. Verificar espacios disponibles
    const puestoDisponible = await this.puestoRepository.findOne({
      where: { 
        tipo: dto.tipo_vehiculo,
        estado: 'DISPONIBLE' 
      },
    });

    if (!puestoDisponible) {
      throw new BadRequestException(
        `No hay espacios disponibles para ${dto.tipo_vehiculo}`
      );
    }

    // 3. Buscar o crear vehículo
    let vehiculo = await this.vehiculoRepository.findOne({
      where: { placa: dto.placa.toUpperCase() },
    });

    if (!vehiculo) {
      vehiculo = this.vehiculoRepository.create({
        placa: dto.placa.toUpperCase(),
        tipo: dto.tipo_vehiculo,
      });
      vehiculo = await this.vehiculoRepository.save(vehiculo);
    }

    // 4. Verificar si es cliente mensual/quincenal
    let cliente = null;
    if (dto.cliente_id) {
      cliente = await this.clienteRepository.findOne({
        where: { id: dto.cliente_id },
        relations: ['suscripciones'],
      });
    }

    // 5. Generar número de ticket único
    const ticketNumero = await this.generarNumeroTicket();

    // 6. Crear registro de ingreso
    const ahora = new Date();
    const registro = this.registroRepository.create({
      vehiculo_id: vehiculo.id,
      cliente_id: cliente?.id || null,
      puesto_id: puestoDisponible.id,
      usuario_ingreso_id: usuarioId,
      fecha_ingreso: ahora,
      hora_ingreso: ahora.toTimeString().split(' ')[0], // HH:MM:SS
      estado: 'ACTIVO',
      ticket_numero: ticketNumero,
      observaciones: dto.observaciones,
    });

    const registroGuardado = await this.registroRepository.save(registro);

    // 7. Marcar puesto como ocupado
    puestoDisponible.estado = 'OCUPADO';
    await this.puestoRepository.save(puestoDisponible);

    // 8. Retornar registro con relaciones
    return await this.registroRepository.findOne({
      where: { id: registroGuardado.id },
      relations: ['vehiculo', 'puesto', 'cliente'],
    });
  }

  /**
   * REGISTRAR SALIDA de vehículo
   * 
   * Pasos:
   * 1. Buscar registro activo
   * 2. Calcular tiempo estacionado
   * 3. Calcular monto a cobrar
   * 4. Actualizar registro
   * 5. Liberar puesto
   */
  async registrarSalida(
    dto: RegistrarSalidaDto,
    usuarioId: number,
  ): Promise<any> {
    // 1. Buscar registro activo
    let registro: Registro;

    if (dto.ticket_numero) {
      registro = await this.registroRepository.findOne({
        where: { 
          ticket_numero: dto.ticket_numero,
          estado: 'ACTIVO' 
        },
        relations: ['vehiculo', 'puesto', 'cliente'],
      });
    } else if (dto.placa) {
      registro = await this.registroRepository.findOne({
        where: { 
          vehiculo: { placa: dto.placa.toUpperCase() },
          estado: 'ACTIVO' 
        },
        relations: ['vehiculo', 'puesto', 'cliente'],
      });
    }

    if (!registro) {
      throw new NotFoundException('No se encontró un registro activo');
    }

    // 2. Calcular tiempo estacionado
    const ahora = new Date();
    const fechaHoraIngreso = new Date(
      `${registro.fecha_ingreso.toISOString().split('T')[0]}T${registro.hora_ingreso}`
    );
    const tiempoMinutos = Math.ceil(
      (ahora.getTime() - fechaHoraIngreso.getTime()) / 60000
    );

    // 3. Calcular monto a cobrar
    const montoTotal = await this.calcularMonto(
      registro.vehiculo.tipo,
      tiempoMinutos,
      registro.cliente
    );

    // 4. Actualizar registro
    registro.fecha_salida = ahora;
    registro.hora_salida = ahora.toTimeString().split(' ')[0];
    registro.tiempo_total = tiempoMinutos;
    registro.monto_total = montoTotal;
    registro.estado = 'FINALIZADO';
    registro.usuario_salida_id = usuarioId;

    const registroActualizado = await this.registroRepository.save(registro);

    // 5. Liberar puesto
    if (registro.puesto) {
      registro.puesto.estado = 'DISPONIBLE';
      await this.puestoRepository.save(registro.puesto);
    }

    // 6. Retornar información de cobro
    return {
      registro: registroActualizado,
      cobro: {
        tiempo_minutos: tiempoMinutos,
        tiempo_formateado: this.formatearTiempo(tiempoMinutos),
        monto_total: montoTotal,
        es_cliente_suscrito: registro.cliente?.tipo_cliente !== 'OCASIONAL',
      },
    };
  }

  /**
   * CALCULAR MONTO a cobrar
   */
  private async calcularMonto(
    tipoVehiculo: string,
    tiempoMinutos: number,
    cliente?: Cliente,
  ): Promise<number> {
    // Si es cliente mensual o quincenal con suscripción activa, no cobra
    if (cliente && (cliente.tipo_cliente === 'MENSUAL' || cliente.tipo_cliente === 'QUINCENAL')) {
      // TODO: Verificar si tiene suscripción activa
      return 0;
    }

    // Buscar tarifa por hora
    const tarifa = await this.tarifaRepository.findOne({
      where: { 
        tipo_vehiculo: tipoVehiculo,
        tipo_tarifa: 'HORA',
        activa: true 
      },
    });

    if (!tarifa) {
      throw new BadRequestException(`No hay tarifa configurada para ${tipoVehiculo}`);
    }

    // Calcular costo
    const horas = Math.ceil(tiempoMinutos / 60);
    const monto = horas * parseFloat(tarifa.valor.toString());

    return monto;
  }

  /**
   * GENERAR número de ticket único
   */
  private async generarNumeroTicket(): Promise<string> {
    const fecha = new Date();
    const año = fecha.getFullYear().toString().slice(-2);
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const dia = fecha.getDate().toString().padStart(2, '0');

    // Contar registros del día para generar correlativo
    const registrosHoy = await this.registroRepository.count({
      where: {
        fecha_ingreso: new Date(fecha.toDateString()),
      },
    });

    const correlativo = (registrosHoy + 1).toString().padStart(4, '0');

    return `TICK-${año}${mes}${dia}-${correlativo}`;
  }

  /**
   * FORMATEAR tiempo en formato legible
   */
  private formatearTiempo(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;

    if (horas > 0) {
      return `${horas}h ${mins}min`;
    }
    return `${mins}min`;
  }

  /**
   * LISTAR vehículos activos (dentro del parqueadero)
   */
  async listarActivos(): Promise<Registro[]> {
    return await this.registroRepository.find({
      where: { estado: 'ACTIVO' },
      relations: ['vehiculo', 'puesto', 'cliente'],
      order: { creado_en: 'DESC' },
    });
  }

  /**
   * BUSCAR registro por ticket
   */
  async buscarPorTicket(ticketNumero: string): Promise<Registro> {
    const registro = await this.registroRepository.findOne({
      where: { ticket_numero: ticketNumero },
      relations: ['vehiculo', 'puesto', 'cliente', 'usuario_ingreso', 'usuario_salida'],
    });

    if (!registro) {
      throw new NotFoundException(`Ticket ${ticketNumero} no encontrado`);
    }

    return registro;
  }

  /**
   * HISTORIAL de registros con filtros
   */
  async historial(filtros: any): Promise<any> {
    const query = this.registroRepository.createQueryBuilder('registro')
      .leftJoinAndSelect('registro.vehiculo', 'vehiculo')
      .leftJoinAndSelect('registro.puesto', 'puesto')
      .leftJoinAndSelect('registro.cliente', 'cliente');

    // Filtro por fecha
    if (filtros.fecha_inicio && filtros.fecha_fin) {
      query.andWhere('registro.fecha_ingreso BETWEEN :inicio AND :fin', {
        inicio: filtros.fecha_inicio,
        fin: filtros.fecha_fin,
      });
    }

    // Filtro por estado
    if (filtros.estado) {
      query.andWhere('registro.estado = :estado', { estado: filtros.estado });
    }

    // Filtro por placa
    if (filtros.placa) {
      query.andWhere('vehiculo.placa LIKE :placa', {
        placa: `%${filtros.placa.toUpperCase()}%`,
      });
    }

    // Paginación
    const page = filtros.page || 1;
    const limit = filtros.limit || 50;
    query.skip((page - 1) * limit).take(limit);

    // Ordenar
    query.orderBy('registro.creado_en', 'DESC');

    const [registros, total] = await query.getManyAndCount();

    return {
      data: registros,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * ESTADÍSTICAS del día
   */
  async estadisticasDelDia(): Promise<any> {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const [ingresos, salidas, activos] = await Promise.all([
      // Total de ingresos hoy
      this.registroRepository.count({
        where: { 
          fecha_ingreso: hoy 
        },
      }),
      
      // Total de salidas hoy
      this.registroRepository.count({
        where: { 
          fecha_salida: hoy 
        },
      }),
      
      // Vehículos activos ahora
      this.registroRepository.count({
        where: { estado: 'ACTIVO' },
      }),
    ]);

    // Calcular ingresos del día
    const registrosFinalizados = await this.registroRepository.find({
      where: { 
        fecha_salida: hoy,
        estado: 'FINALIZADO'
      },
    });

    const totalIngresos = registrosFinalizados.reduce(
      (sum, registro) => sum + parseFloat(registro.monto_total?.toString() || '0'),
      0
    );

    return {
      fecha: hoy.toISOString().split('T')[0],
      ingresos_vehiculos: ingresos,
      salidas_vehiculos: salidas,
      vehiculos_activos: activos,
      total_ingresos_dinero: totalIngresos,
    };
  }
}
```

---

## 4️⃣ CONTROLADOR DE VEHÍCULOS
**Archivo:** `src/modules/vehiculos/vehiculos.controller.ts`

```typescript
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
```

---

## 5️⃣ CONTROLADOR DE REGISTROS
**Archivo:** `src/modules/vehiculos/registros.controller.ts`

```typescript
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query,
  UseGuards,
  Request 
} from '@nestjs/common';
import { RegistrosService } from './registros.service';
import { RegistrarIngresoDto } from './dto/registrar-ingreso.dto';
import { RegistrarSalidaDto } from './dto/registrar-salida.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controlador de Registros
 * 
 * Endpoints para ingreso/salida de vehículos
 */
@Controller('api/registros')
@UseGuards(JwtAuthGuard)
export class RegistrosController {
  constructor(private readonly registrosService: RegistrosService) {}

  /**
   * POST /api/registros/ingreso
   * Registrar ingreso de vehículo
   */
  @Post('ingreso')
  async registrarIngreso(
    @Body() dto: RegistrarIngresoDto,
    @Request() req,
  ) {
    return await this.registrosService.registrarIngreso(dto, req.user.id);
  }

  /**
   * POST /api/registros/salida
   * Registrar salida de vehículo
   */
  @Post('salida')
  async registrarSalida(
    @Body() dto: RegistrarSalidaDto,
    @Request() req,
  ) {
    return await this.registrosService.registrarSalida(dto, req.user.id);
  }

  /**
   * GET /api/registros/activos
   * Listar vehículos activos (dentro del parqueadero)
   */
  @Get('activos')
  async listarActivos() {
    return await this.registrosService.listarActivos();
  }

  /**
   * GET /api/registros/ticket/:numero
   * Buscar registro por número de ticket
   */
  @Get('ticket/:numero')
  async buscarPorTicket(@Param('numero') numero: string) {
    return await this.registrosService.buscarPorTicket(numero);
  }

  /**
   * GET /api/registros/historial
   * Historial de registros con filtros
   */
  @Get('historial')
  async historial(@Query() filtros: any) {
    return await this.registrosService.historial(filtros);
  }

  /**
   * GET /api/registros/estadisticas/hoy
   * Estadísticas del día actual
   */
  @Get('estadisticas/hoy')
  async estadisticasDelDia() {
    return await this.registrosService.estadisticasDelDia();
  }
}
```

---

## 6️⃣ DTOs (DATA TRANSFER OBJECTS)

### CreateVehiculoDto
**Archivo:** `src/modules/vehiculos/dto/create-vehiculo.dto.ts`

```typescript
import { 
  IsString, 
  IsNotEmpty, 
  IsEnum, 
  IsOptional, 
  Length 
} from 'class-validator';

export class CreateVehiculoDto {
  @IsString()
  @IsNotEmpty({ message: 'La placa es requerida' })
  @Length(5, 10, { message: 'La placa debe tener entre 5 y 10 caracteres' })
  placa: string;

  @IsEnum(['AUTO', 'MOTO', 'CAMIONETA', 'CAMION'], {
    message: 'El tipo debe ser AUTO, MOTO, CAMIONETA o CAMION',
  })
  tipo: 'AUTO' | 'MOTO' | 'CAMIONETA' | 'CAMION';

  @IsOptional()
  @IsString()
  marca?: string;

  @IsOptional()
  @IsString()
  modelo?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  propietario?: string;

  @IsOptional()
  @IsString()
  observaciones?: string;
}
```

### UpdateVehiculoDto
**Archivo:** `src/modules/vehiculos/dto/update-vehiculo.dto.ts`

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateVehiculoDto } from './create-vehiculo.dto';

// PartialType hace que todos los campos sean opcionales
export class UpdateVehiculoDto extends PartialType(CreateVehiculoDto) {}
```

### RegistrarIngresoDto
**Archivo:** `src/modules/vehiculos/dto/registrar-ingreso.dto.ts`

```typescript
import { 
  IsString, 
  IsNotEmpty, 
  IsEnum, 
  IsOptional, 
  IsNumber 
} from 'class-validator';

export class RegistrarIngresoDto {
  @IsString()
  @IsNotEmpty({ message: 'La placa es requerida' })
  placa: string;

  @IsEnum(['AUTO', 'MOTO', 'CAMIONETA', 'CAMION'])
  tipo_vehiculo: 'AUTO' | 'MOTO' | 'CAMIONETA' | 'CAMION';

  @IsOptional()
  @IsNumber()
  cliente_id?: number;

  @IsOptional()
  @IsString()
  observaciones?: string;
}
```

### RegistrarSalidaDto
**Archivo:** `src/modules/vehiculos/dto/registrar-salida.dto.ts`

```typescript
import { IsString, IsOptional } from 'class-validator';

export class RegistrarSalidaDto {
  @IsOptional()
  @IsString()
  placa?: string;

  @IsOptional()
  @IsString()
  ticket_numero?: string;
}
```

---

## 7️⃣ EJEMPLO DE USO COMPLETO

### Desde el Frontend (Vue 3):

```javascript
// ====== REGISTRAR INGRESO ======
const registrarIngreso = async (placa, tipoVehiculo) => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:3000/api/registros/ingreso', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      placa: placa,
      tipo_vehiculo: tipoVehiculo
    })
  });

  const data = await response.json();
  
  console.log('Ticket:', data.ticket_numero);
  console.log('Puesto:', data.puesto.numero);
  
  return data;
};

// ====== REGISTRAR SALIDA ======
const registrarSalida = async (ticketNumero) => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:3000/api/registros/salida', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      ticket_numero: ticketNumero
    })
  });

  const data = await response.json();
  
  console.log('Tiempo:', data.cobro.tiempo_formateado);
  console.log('Monto:', data.cobro.monto_total);
  
  return data;
};

// ====== LISTAR VEHÍCULOS ACTIVOS ======
const obtenerVehiculosActivos = async () => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:3000/api/registros/activos', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const vehiculos = await response.json();
  return vehiculos;
};
```

---

## 8️⃣ FLUJO VISUAL COMPLETO

### INGRESO:
```
┌─────────────────────────────────────────────────────────────┐
│ 1. Usuario escanea placa o la ingresa manualmente           │
│    Input: { placa: "ABC123", tipo_vehiculo: "AUTO" }        │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Backend verifica:                                         │
│    ✓ ¿Hay espacios disponibles?                             │
│    ✓ ¿El vehículo ya está dentro?                           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Sistema busca o crea el vehículo                         │
│    - Si existe: usa el registro existente                    │
│    - Si no: crea nuevo vehículo                              │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Asigna puesto disponible                                  │
│    Marca puesto como OCUPADO                                 │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Crea registro de ingreso                                  │
│    - ticket_numero: TICK-240216-0001                        │
│    - fecha_ingreso: 2024-02-16                              │
│    - hora_ingreso: 14:30:00                                 │
│    - estado: ACTIVO                                          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Retorna información del ticket                            │
│    {                                                         │
│      ticket_numero: "TICK-240216-0001",                     │
│      placa: "ABC123",                                        │
│      puesto: { numero: "A-15" },                            │
│      hora_ingreso: "14:30:00"                               │
│    }                                                         │
└─────────────────────────────────────────────────────────────┘
```

### SALIDA:
```
┌─────────────────────────────────────────────────────────────┐
│ 1. Usuario ingresa ticket o placa                           │
│    Input: { ticket_numero: "TICK-240216-0001" }             │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Backend busca registro activo                             │
│    WHERE ticket_numero = 'TICK-240216-0001'                  │
│    AND estado = 'ACTIVO'                                     │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Calcula tiempo estacionado                                │
│    Ingreso: 14:30:00                                         │
│    Salida:  17:45:00                                         │
│    Tiempo: 195 minutos (3h 15min)                           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Busca tarifa y calcula monto                              │
│    Tarifa AUTO por HORA: $3.000                              │
│    Horas: 4 (se redondea hacia arriba)                       │
│    Monto: $12.000                                            │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Actualiza registro                                        │
│    - fecha_salida: 2024-02-16                               │
│    - hora_salida: 17:45:00                                  │
│    - tiempo_total: 195                                       │
│    - monto_total: 12000                                      │
│    - estado: FINALIZADO                                      │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Libera puesto                                             │
│    Marca puesto A-15 como DISPONIBLE                         │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. Retorna información de cobro                              │
│    {                                                         │
│      tiempo_formateado: "3h 15min",                         │
│      monto_total: 12000,                                     │
│      placa: "ABC123",                                        │
│      ticket_numero: "TICK-240216-0001"                      │
│    }                                                         │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Crear entidades Vehiculo y Registro
- [ ] Crear VehiculosModule
- [ ] Implementar VehiculosService (CRUD de vehículos)
- [ ] Implementar RegistrosService (ingreso/salida)
- [ ] Crear controladores
- [ ] Crear DTOs con validaciones
- [ ] Probar registro de ingreso
- [ ] Probar registro de salida
- [ ] Verificar cálculo de tiempo y monto
- [ ] Probar con Postman/Insomnia
- [ ] Implementar manejo de errores

---

**Siguiente paso:** Implementar módulos de Clientes, Caja y Reportes.
