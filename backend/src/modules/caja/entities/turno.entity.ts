import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

export enum EstadoTurno {
  ABIERTO = 'ABIERTO',
  CERRADO = 'CERRADO',
}

@Entity('turnos')
export class Turno {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  usuario_id: number;

  @Column({ type: 'timestamp' })
  fecha_inicio: Date;

  @Column({ type: 'timestamp', nullable: true })
  fecha_cierre: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto_inicial: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  monto_final: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_ingresos: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_egresos: number;

  @Column({ type: 'enum', enum: EstadoTurno, default: EstadoTurno.ABIERTO })
  estado: EstadoTurno;

  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;
}
