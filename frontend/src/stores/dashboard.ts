import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref({
    vehiculosActivos: 0,
    ingresosHoy: 0,
    totalRecaudado: 0,
    espaciosDisponibles: 0
  })
  const loading = ref(false)

  async function fetchStats() {
    loading.value = true
    try {
      const { data } = await api.get('/api/registros/estadisticas/hoy')
      stats.value = {
        vehiculosActivos: data.vehiculos_activos,
        ingresosHoy: data.ingresos_hoy,
        totalRecaudado: data.total_recaudado,
        espaciosDisponibles: 52 - data.vehiculos_activos
      }
    } finally {
      loading.value = false
    }
  }

  return { stats, loading, fetchStats }
})
