import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export interface Configuracion {
  id: number
  nombre_parqueadero: string
  logo: string | null
  nit: string | null
  direccion: string | null
  telefono: string | null
  email: string | null
  moneda: string
  mensaje_ticket: string | null
  imprimir_logo_ticket: boolean
  creado_en: string
  actualizado_en: string
}

export const useConfiguracionStore = defineStore('configuracion', () => {
  const configuracion = ref<Configuracion | null>(null)
  const loading = ref(false)

  async function fetchConfiguracion() {
    loading.value = true
    try {
      const { data } = await api.get('/api/configuracion')
      configuracion.value = data
      return data
    } catch (error) {
      console.error('Error al cargar configuración:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function updateConfiguracion(datos: Partial<Configuracion>) {
    loading.value = true
    try {
      const { data } = await api.put('/api/configuracion', datos)
      configuracion.value = data
      return data
    } catch (error) {
      console.error('Error al actualizar configuración:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function updateLogo(logoBase64: string) {
    loading.value = true
    try {
      const { data } = await api.post('/api/configuracion/logo', { logo: logoBase64 })
      configuracion.value = data
      return data
    } catch (error) {
      console.error('Error al actualizar logo:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  async function deleteLogo() {
    loading.value = true
    try {
      const { data } = await api.delete('/api/configuracion/logo')
      configuracion.value = data
      return data
    } catch (error) {
      console.error('Error al eliminar logo:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    configuracion,
    loading,
    fetchConfiguracion,
    updateConfiguracion,
    updateLogo,
    deleteLogo
  }
}, {
  persist: true
})
