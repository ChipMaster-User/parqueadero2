import api from './api'

export const authService = {
  login: (credentials: any) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getPerfil: () => api.get('/auth/perfil')
}
