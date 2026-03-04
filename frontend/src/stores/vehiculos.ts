import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useVehiculosStore = defineStore('vehiculos', () => {
  const vehiculos = ref([])
  const loading = ref(false)

  async function fetchVehiculos() {
    loading.value = true
    try {
      const { data } = await api.get('/api/vehiculos')
      vehiculos.value = data
    } finally {
      loading.value = false
    }
  }

  return { vehiculos, loading, fetchVehiculos }
})
