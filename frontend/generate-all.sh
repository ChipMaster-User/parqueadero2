#!/bin/bash
set -e

echo "🎨 Generando proyecto completo de Frontend..."
echo ""

# ========== ENV.D.TS ==========
cat > src/env.d.ts << 'EOF'
/// <reference types="vite/client" />
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
EOF
echo "✅ env.d.ts"

# ========== MAIN.TS ==========
cat > src/main.ts << 'EOF'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import './assets/styles/main.css'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(vuetify)
app.use(Toast, {
  position: 'top-right',
  timeout: 3000,
  closeOnClick: true,
  pauseOnHover: true
})

app.mount('#app')
EOF
echo "✅ main.ts"

# ========== APP.VUE ==========
cat > src/App.vue << 'EOF'
<template>
  <v-app>
    <router-view />
  </v-app>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

onMounted(() => {
  // Verificar token al cargar la app
  if (authStore.token) {
    authStore.verifyToken()
  }
})
</script>
EOF
echo "✅ App.vue"

echo ""
echo "✅ Archivos base creados exitosamente"
