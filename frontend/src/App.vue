<template>
  <v-app>
    <router-view />
  </v-app>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
let rafId = 0
let pendingX = 0
let pendingY = 0

function applyPerspective() {
  const root = document.documentElement
  root.style.setProperty('--p3d-mx', pendingX.toFixed(3))
  root.style.setProperty('--p3d-my', pendingY.toFixed(3))
  rafId = 0
}

function updatePerspective(event: MouseEvent) {
  pendingX = (event.clientX / window.innerWidth - 0.5) * 2
  pendingY = (event.clientY / window.innerHeight - 0.5) * 2

  if (!rafId) {
    rafId = requestAnimationFrame(applyPerspective)
  }
}

onMounted(() => {
  // Verificar token al cargar la app
  if (authStore.token) {
    authStore.verifyToken()
  }

  window.addEventListener('mousemove', updatePerspective, { passive: true })
})

onUnmounted(() => {
  if (rafId) cancelAnimationFrame(rafId)
  window.removeEventListener('mousemove', updatePerspective)
})
</script>
