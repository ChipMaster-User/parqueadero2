import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useRegistrosStore = defineStore('registros', () => {
  const registros = ref([])
  const loading = ref(false)

  async function fetchActivos() {
    loading.value = true
    try {
      const { data } = await api.get('/api/registros/activos')
      registros.value = data
    } finally {
      loading.value = false
    }
  }

  return { registros, loading, fetchActivos }
})
