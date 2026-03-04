import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Between } from 'typeorm';
import { IsString, IsNotEmpty, IsEnum, IsOptional, IsNumber, Min } from 'class-validator';
import { Registro } from './entities/registro.entity';
import { Vehiculo, TipoVehiculo } from '../vehiculos/entities/vehiculo.entity';

// ==========================================
// DTOs
// ==========================================

export class RegistrarIngresoDto {
  @IsString()
  @IsNotEmpty()
  placa: string;

  @IsEnum(TipoVehiculo)
  tipo_vehiculo: TipoVehiculo;

  @IsString()
  @IsOptional()
  observaciones?: string;
}

export class CalcularTarifaDto {
  @IsString()
  @IsNotEmpty()
  placa: string;
}

export class RegistrarSalidaDto {
  @IsString()
  @IsNotEmpty()
  placa: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  valor_pagado?: number;
}

// ==========================================
// TARIFAS
// ==========================================

const TARIFAS = {
  AUTO: 3000,
  MOTO: 2000,
  CAMIONETA: 4000,
  CAMION: 5000
};

const VALOR_MINIMO = 2000;

// ==========================================
// SERVICE
// ==========================================

@Injectable()
export class RegistrosService {
  constructor(
    @InjectRepository(Registro)
    private readonly registroRepository: Repository<Registro>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,
  ) {}

  // ==========================================
  // MÓDULO DE INGRESO
  // ==========================================

  /**
   * Registrar el ingreso de un vehículo al parqueadero
   */
  async registrarIngreso(dto: RegistrarIngresoDto, usuarioId: number) {
    const placaUpperCase = dto.placa.toUpperCase();

    // Buscar o crear el vehículo
    let vehiculo = await this.vehiculoRepository.findOne({
      where: { placa: placaUpperCase }
    });

    if (!vehiculo) {
      vehiculo = this.vehiculoRepository.create({
        placa: placaUpperCase,
        tipo_vehiculo: dto.tipo_vehiculo,
        marca: 'N/A',
        modelo: 'N/A',
        color: 'N/A',
      });
      await this.vehiculoRepository.save(vehiculo);
    }

    // Verificar si ya tiene un ingreso activo (sin salida)
    const ingresoActivo = await this.registroRepository.findOne({
      where: {
        vehiculo: { id: vehiculo.id },
        fecha_salida: IsNull()
      }
    });

    if (ingresoActivo) {
      throw new BadRequestException(
        `El vehículo ${placaUpperCase} ya tiene un ingreso activo`
      );
    }

    // Generar número de ticket
    const ultimoRegistro = await this.registroRepository.findOne({
      order: { id: 'DESC' }
    });
    const siguienteNumero = ultimoRegistro ? ultimoRegistro.id + 1 : 1;
    const ticketNumero = `T-${String(siguienteNumero).padStart(6, '0')}`;

    // Generar número de puesto (simulado - puedes mejorar esto)
    const tipoPuesto = dto.tipo_vehiculo === 'MOTO' ? 'M' : 'A';
    const numeroPuesto = Math.floor(Math.random() * 50) + 1;
    const puestoNumero = `${tipoPuesto}-${String(numeroPuesto).padStart(2, '0')}`;

    // Crear el registro de ingreso
    const registro = this.registroRepository.create({
      vehiculo,
      ticket_numero: ticketNumero,
      puesto_numero: puestoNumero,
      fecha_entrada: new Date(),
      observaciones: dto.observaciones,
    });

    await this.registroRepository.save(registro);

    return {
      mensaje: 'Ingreso registrado exitosamente',
      ticket_numero: ticketNumero,
      placa: placaUpperCase,
      tipo_vehiculo: dto.tipo_vehiculo,
      puesto_numero: puestoNumero,
      fecha_entrada: registro.fecha_entrada,
    };
  }

  /**
   * Obtener registros activos (vehículos en el parqueadero)
   */
  async obtenerRegistrosActivos() {
    return this.registroRepository.find({
      where: { fecha_salida: IsNull() },
      relations: ['vehiculo'],
      order: { fecha_entrada: 'DESC' }
    });
  }

  /**
   * Obtener todos los registros con filtros opcionales
   */
  async obtenerTodos(filtros?: any) {
    const query = this.registroRepository
      .createQueryBuilder('registro')
      .leftJoinAndSelect('registro.vehiculo', 'vehiculo')
      .orderBy('registro.id', 'DESC');

    if (filtros?.fecha_inicio && filtros?.fecha_fin) {
      query.andWhere('registro.fecha_entrada BETWEEN :inicio AND :fin', {
        inicio: filtros.fecha_inicio,
        fin: filtros.fecha_fin
      });
    }

    return query.getMany();
  }

  /**
   * Obtener estadísticas del día
   */
  async obtenerEstadisticasHoy() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    // Vehículos activos
    const vehiculosActivos = await this.registroRepository.count({
      where: { fecha_salida: IsNull() }
    });

    // Ingresos del día
    const ingresosHoy = await this.registroRepository.count({
      where: {
        fecha_entrada: Between(hoy, manana)
      }
    });

    // Total recaudado del día
    const registrosHoy = await this.registroRepository.find({
      where: {
        fecha_salida: Between(hoy, manana)
      }
    });

    const totalRecaudado = registrosHoy.reduce(
      (sum, reg) => sum + (reg.valor_pagado || 0),
      0
    );

    return {
      vehiculos_activos: vehiculosActivos,
      ingresos_hoy: ingresosHoy,
      total_recaudado: totalRecaudado,
      espacios_disponibles: 52 - vehiculosActivos
    };
  }

  // ==========================================
  // MÓDULO DE SALIDA
  // ==========================================

  /**
   * Calcular el valor a pagar según el tiempo transcurrido
   */
  async calcularTarifa(dto: CalcularTarifaDto) {
    const placaUpperCase = dto.placa.toUpperCase();

    // Buscar el registro activo (sin fecha de salida)
    const registro = await this.registroRepository
      .createQueryBuilder('registro')
      .leftJoinAndSelect('registro.vehiculo', 'vehiculo')
      .where('vehiculo.placa = :placa', { placa: placaUpperCase })
      .andWhere('registro.fecha_salida IS NULL')
      .orderBy('registro.id', 'DESC')
      .getOne();

    if (!registro) {
      throw new NotFoundException(
        `No se encontró un vehículo activo con la placa ${placaUpperCase}`
      );
    }

    // Calcular tiempo transcurrido
    const fechaEntrada = new Date(registro.fecha_entrada);
    const fechaActual = new Date();
    const milisegundos = fechaActual.getTime() - fechaEntrada.getTime();
    const minutosTotales = Math.floor(milisegundos / (1000 * 60));
    const horasTotales = milisegundos / (1000 * 60 * 60);

    // Obtener tarifa según tipo de vehículo
    const tarifaPorHora = TARIFAS[registro.vehiculo.tipo_vehiculo] || TARIFAS.AUTO;

    // Calcular valor total
    let valorTotal = Math.ceil(horasTotales * tarifaPorHora);

    // Aplicar valor mínimo (primera hora o fracción)
    if (valorTotal < VALOR_MINIMO) {
      valorTotal = VALOR_MINIMO;
    }

    // Redondear a múltiplo de 100 (facilita el cambio)
    valorTotal = Math.ceil(valorTotal / 100) * 100;

    return {
      registro: {
        id: registro.id,
        ticket_numero: registro.ticket_numero,
        placa: registro.vehiculo.placa,
        tipo_vehiculo: registro.vehiculo.tipo_vehiculo,
        marca: registro.vehiculo.marca,
        modelo: registro.vehiculo.modelo,
        color: registro.vehiculo.color,
        puesto_numero: registro.puesto_numero,
        fecha_entrada: registro.fecha_entrada,
        observaciones: registro.observaciones
      },
      tiempo: {
        minutos: minutosTotales,
        horas: Math.floor(minutosTotales / 60),
        minutos_restantes: minutosTotales % 60,
        texto: this.formatearTiempo(minutosTotales)
      },
      tarifa: {
        por_hora: tarifaPorHora,
        valor_total: valorTotal,
        valor_minimo: VALOR_MINIMO
      }
    };
  }

  /**
   * Registrar la salida del vehículo
   */
  async registrarSalida(dto: RegistrarSalidaDto, usuarioId: number) {
    // Primero calcular la tarifa
    const calculo = await this.calcularTarifa({ placa: dto.placa });

    // Buscar el registro
    const registro = await this.registroRepository.findOne({
      where: { id: calculo.registro.id },
      relations: ['vehiculo']
    });

    if (!registro) {
      throw new NotFoundException('Registro no encontrado');
    }

    if (registro.fecha_salida) {
      throw new BadRequestException('Este vehículo ya tiene salida registrada');
    }

    // Actualizar el registro con la salida
    registro.fecha_salida = new Date();
    registro.valor_pagado = dto.valor_pagado || calculo.tarifa.valor_total;
    
    // Guardar
    await this.registroRepository.save(registro);

    // Retornar información completa para el ticket
    return {
      mensaje: 'Salida registrada exitosamente',
      ticket: {
        ticket_numero: registro.ticket_numero,
        placa: registro.vehiculo.placa,
        tipo_vehiculo: registro.vehiculo.tipo_vehiculo,
        marca: registro.vehiculo.marca,
        modelo: registro.vehiculo.modelo,
        color: registro.vehiculo.color,
        puesto_numero: registro.puesto_numero,
        fecha_entrada: registro.fecha_entrada,
        fecha_salida: registro.fecha_salida,
        tiempo_total: calculo.tiempo.texto,
        minutos_total: calculo.tiempo.minutos,
        valor_pagado: registro.valor_pagado,
        tarifa_hora: calculo.tarifa.por_hora
      }
    };
  }

  /**
   * Formatear tiempo en texto legible
   */
  private formatearTiempo(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;

    if (horas === 0) {
      return `${mins} minuto${mins !== 1 ? 's' : ''}`;
    } else if (mins === 0) {
      return `${horas} hora${horas !== 1 ? 's' : ''}`;
    } else {
      return `${horas} hora${horas !== 1 ? 's' : ''} y ${mins} minuto${mins !== 1 ? 's' : ''}`;
    }
  }
}
