import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import type { User, LoginCredentials } from '@/types/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.rol === 'ADMIN')

  async function login(credentials: LoginCredentials) {
    loading.value = true
    try {
      const { data } = await api.post('/auth/login', credentials)
      token.value = data.access_token
      user.value = data.user
      // FIX: concatenación en lugar de template literal
      api.defaults.headers.common['Authorization'] = 'Bearer ' + data.access_token
      return data
    } finally {
      loading.value = false
    }
  }

  async function verifyToken() {
    if (!token.value) return false
    try {
      const { data } = await api.get('/auth/perfil')
      user.value = data
      return true
    } catch {
      logout()
      return false
    }
  }

  function logout() {
    user.value = null
    token.value = null
    delete api.defaults.headers.common['Authorization']
  }

  return { user, token, loading, isAuthenticated, isAdmin, login, logout, verifyToken }
}, {
  persist: true
})
