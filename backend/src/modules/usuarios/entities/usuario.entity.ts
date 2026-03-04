import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Cliente } from '../../clientes/entities/cliente.entity';

export enum RolUsuario {
  ADMIN = 'ADMIN',
  OPERARIO = 'OPERARIO',
  CLIENTE = 'CLIENTE',
}

/**
 * Entidad Usuario
 * Representa a los usuarios del sistema (administradores y operarios).
 */
@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true, length: 50 })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  @Exclude()
  password: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', nullable: true, length: 100 })
  email: string;

  @Column({
    type: 'enum',
    enum: RolUsuario,
    default: RolUsuario.OPERARIO,
  })
  rol: RolUsuario;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({ type: 'integer', nullable: true })
  cliente_id: number | null;

  @ManyToOne(() => Cliente, { nullable: true })
  @JoinColumn({ name: 'cliente_id' })
  cliente?: Cliente;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}
