import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TipoVehiculoTarifa {
  AUTO = 'AUTO',
  MOTO = 'MOTO',
  CAMIONETA = 'CAMIONETA',
  CAMION = 'CAMION',
}

export enum TipoTarifa {
  HORA = 'HORA',
  DIA = 'DIA',
  NOCHE = 'NOCHE',
  MENSUAL = 'MENSUAL',
  QUINCENAL = 'QUINCENAL',
}

/**
 * Entidad Tarifa
 * Define los precios para los diferentes tipos de vehículos y períodos.
 */
@Entity('tarifas')
export class Tarifa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: TipoVehiculoTarifa })
  tipo_vehiculo: TipoVehiculoTarifa;

  @Column({ type: 'enum', enum: TipoTarifa })
  tipo_tarifa: TipoTarifa;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  valor: number;

  @Column({ type: 'integer', nullable: true })
  tiempo_minimo: number | null;

  @Column({ type: 'boolean', default: true })
  activa: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}
