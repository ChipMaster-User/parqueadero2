import api from './api'

export const impresionService = {
  getPrinters: () => api.get('/api/impresion/impresoras'),
  getFactura: (ticketNumero: string) => api.get(`/api/impresion/factura/${ticketNumero}`),
  imprimirFactura: (ticketNumero: string, impresora?: string, perfil = 'ESTANDAR') =>
    api.post(`/api/impresion/factura/${ticketNumero}/imprimir`, { impresora, perfil })
}
