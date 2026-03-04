import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn 
} from 'typeorm';

/**
 * Entidad Cámara
 * 
 * Registra las cámaras de reconocimiento de placas configuradas.
 */
@Entity('camaras')
export class Camara {
  @PrimaryGeneratedColumn()
  id: number;

  // Nombre de la cámara
  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  // Ubicación física
  @Column({ 
    type: 'enum',
    enum: ['ENTRADA', 'SALIDA', 'INTERNA']
  })
  ubicacion: 'ENTRADA' | 'SALIDA' | 'INTERNA';

  // Dirección IP de la cámara
  @Column({ type: 'varchar', length: 50, nullable: true })
  ip_address: string;

  // Tipo de cámara
  @Column({ type: 'varchar', length: 50, nullable: true })
  tipo: string;

  // URL del stream de video
  @Column({ type: 'varchar', length: 255, nullable: true })
  url_stream: string;

  // Indica si la cámara está activa
  @Column({ type: 'boolean', default: true })
  activa: boolean;

  // Configuración adicional en JSON
  @Column({ type: 'json', nullable: true })
  configuracion: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}
