import api from './api'

export const registrosService = {
  getActivos: () => api.get('/api/registros/activos'),
  ingreso: (data: any) => api.post('/api/registros/ingreso', data),
  salida: (data: any) => api.post('/api/registros/salida', data),
  getEstadisticas: () => api.get('/api/registros/estadisticas/hoy')
}
