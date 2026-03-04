export interface Vehiculo {
  id: number
  placa: string
  tipo: 'AUTO' | 'MOTO'
  marca?: string
  modelo?: string
  color?: string
  propietario?: string
}
