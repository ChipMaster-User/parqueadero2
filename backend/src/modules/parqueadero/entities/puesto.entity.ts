import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

export enum TipoPuesto {
  AUTO = 'AUTO',
  MOTO = 'MOTO',
  CAMIONETA = 'CAMIONETA',   // ← Alineado con TipoVehiculo
  DISCAPACITADOS = 'DISCAPACITADOS',
  CARGA = 'CARGA',
}

export enum EstadoPuesto {
  DISPONIBLE = 'DISPONIBLE',
  OCUPADO = 'OCUPADO',
  RESERVADO = 'RESERVADO',
  MANTENIMIENTO = 'MANTENIMIENTO',
}

/**
 * Entidad Puesto
 * Representa cada espacio físico del parqueadero.
 *
 * NOTA: El enum TipoPuesto incluye CAMIONETA para poder asignar
 * puestos a ese tipo de vehículo. El seed crea puestos AUTO y MOTO.
 */
@Entity('puestos')
export class Puesto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', unique: true, length: 10 })
  numero: string;

  @Column({
    type: 'enum',
    enum: TipoPuesto,
    default: TipoPuesto.AUTO,
  })
  tipo: TipoPuesto;

  @Column({
    type: 'enum',
    enum: EstadoPuesto,
    default: EstadoPuesto.DISPONIBLE,
  })
  estado: EstadoPuesto;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ubicacion: string;

  @Column({ type: 'text', nullable: true })
  observaciones: string;
}
