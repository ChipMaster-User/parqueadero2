import axios from 'axios'
import { useToast } from 'vue-toastification'

const toast = useToast()

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000
})

api.interceptors.request.use(
  config => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('auth')
        if (raw) {
          const data = JSON.parse(raw)
          const token = data?.token
          if (token) {
            config.headers = config.headers || {}
            config.headers['Authorization'] = 'Bearer ' + token
          }
        }
      } catch {
        // ignore malformed storage
      }
    }
    return config
  },
  error => Promise.reject(error)
)

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      toast.error('Sesión expirada. Por favor inicia sesión nuevamente.')
      window.location.href = '/login'
    } else if (error.response?.status >= 500) {
      toast.error('Error del servidor. Intenta nuevamente.')
    }
    return Promise.reject(error)
  }
)

export default api
