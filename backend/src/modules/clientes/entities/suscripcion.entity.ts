import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Cliente } from './cliente.entity';

export enum TipoSuscripcion {
  MENSUAL = 'MENSUAL',
  QUINCENAL = 'QUINCENAL',
}

export enum EstadoSuscripcion {
  ACTIVA = 'ACTIVA',
  POR_VENCER = 'POR_VENCER',
  VENCIDA = 'VENCIDA',
  CANCELADA = 'CANCELADA',
}

@Entity('suscripciones')
export class Suscripcion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  cliente_id: number;

  @Column({ type: 'enum', enum: TipoSuscripcion, default: TipoSuscripcion.MENSUAL })
  tipo: TipoSuscripcion;

  @Column({ type: 'date' })
  fecha_inicio: Date;

  @Column({ type: 'date' })
  fecha_fin: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto: number;

  @Column({ type: 'enum', enum: EstadoSuscripcion, default: EstadoSuscripcion.ACTIVA })
  estado: EstadoSuscripcion;

  @Index()
  @Column({ type: 'varchar', length: 10, nullable: true })
  placa_vehiculo: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @ManyToOne(() => Cliente)
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;
}
