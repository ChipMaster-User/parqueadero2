import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Vehiculo } from './vehiculo.entity';

@Entity('registros')
export class Registro {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Vehiculo, { eager: true })
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @Column({ type: 'varchar', length: 20, unique: true })
  ticket_numero: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  puesto_numero: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha_entrada: Date;

  @Column({ type: 'timestamp', nullable: true })
  fecha_salida: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  valor_pagado: number;

  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}