export interface Registro {
  id: number
  vehiculo_id: number
  ticket_numero: string
  fecha_ingreso: string
  hora_ingreso: string
  fecha_salida?: string
  hora_salida?: string
  estado: 'ACTIVO' | 'FINALIZADO'
  monto_total?: number
}
