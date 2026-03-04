import api from './api'

export const clientesService = {
  getAll: () => api.get('/api/clientes'),
  create: (data: any) => api.post('/api/clientes', data),
  register: (data: any) => api.post('/api/clientes/registro', data)
}
