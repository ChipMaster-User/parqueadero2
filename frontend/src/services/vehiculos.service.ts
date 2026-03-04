import api from './api'

export const vehiculosService = {
  getAll: () => api.get('/api/vehiculos'),
  getOne: (id: number) => api.get(`/api/vehiculos/${id}`),
  create: (data: any) => api.post('/api/vehiculos', data),
  update: (id: number, data: any) => api.put(`/api/vehiculos/${id}`, data),
  delete: (id: number) => api.delete(`/api/vehiculos/${id}`)
}
