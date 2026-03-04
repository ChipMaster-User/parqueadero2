#!/bin/bash
echo "🏗️  Construyendo proyecto completo..."

# PLUGIN VUETIFY
mkdir -p src/plugins
cat > src/plugins/vuetify.ts << 'VUETIFY'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#1e3a8a',    // Navy blue Montesoft
          secondary: '#0ea5e9',  // Cyan
          accent: '#dc2626',     // Red/Orange
          error: '#ef4444',
          info: '#3b82f6',
          success: '#10b981',
          warning: '#f59e0b',
          background: '#f8fafc',
          surface: '#ffffff'
        }
      }
    }
  }
})
VUETIFY

# ROUTER
mkdir -p src/router
cat > src/router/index.ts << 'ROUTER'
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Public/HomePage.vue')
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Auth/LoginView.vue')
    },
    {
      path: '/admin',
      component: () => import('@/views/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/Dashboard/DashboardView.vue')
        },
        {
          path: 'vehiculos',
          name: 'vehiculos',
          component: () => import('@/views/Vehiculos/VehiculosList.vue')
        },
        {
          path: 'registros',
          name: 'registros',
          component: () => import('@/views/Registros/RegistrosActivos.vue')
        },
        {
          path: 'registros/ingreso',
          name: 'ingreso',
          component: () => import('@/views/Registros/IngresarVehiculo.vue')
        },
        {
          path: 'clientes',
          name: 'clientes',
          component: () => import('@/views/Clientes/ClientesList.vue')
        },
        {
          path: 'usuarios',
          name: 'usuarios',
          component: () => import('@/views/Usuarios/UsuariosList.vue'),
          meta: { requiresAdmin: true }
        },
        {
          path: 'caja',
          name: 'caja',
          component: () => import('@/views/Caja/TurnoActual.vue')
        },
        {
          path: 'reportes',
          name: 'reportes',
          component: () => import('@/views/Reportes/ReportesView.vue')
        }
      ]
    }
  ]
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresAdmin && authStore.user?.rol !== 'ADMIN') {
    next('/admin')
  } else if (to.path === '/login' && authStore.isAuthenticated) {
    next('/admin')
  } else {
    next()
  }
})

export default router
ROUTER

echo "✅ Plugin y Router creados"
# STORES
mkdir -p src/stores
cat > src/stores/auth.ts << 'AUTHSTORE'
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
      api.defaults.headers.common['Authorization'] = \`Bearer \${data.access_token}\`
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
AUTHSTORE

cat > src/stores/dashboard.ts << 'DASHSTORE'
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
DASHSTORE

# SERVICES
mkdir -p src/services
cat > src/services/api.ts << 'API'
import axios from 'axios'
import { useToast } from 'vue-toastification'

const toast = useToast()

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000
})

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
API

# TYPES
mkdir -p src/types
cat > src/types/auth.ts << 'AUTHTYPES'
export interface User {
  id: number
  username: string
  nombre: string
  email?: string
  rol: 'ADMIN' | 'OPERARIO'
  activo: boolean
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  user: User
}
AUTHTYPES

# UTILS
mkdir -p src/utils
cat > src/utils/format.ts << 'FORMAT'
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(value)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(date))
}

export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat('es-CO', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}
FORMAT

echo "✅ Stores, Services, Types y Utils creados"
# STYLES
mkdir -p src/assets/styles
cat > src/assets/styles/main.css << 'MAINCSS'
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Roboto', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Clases de utilidad */
.text-montesoft-primary { color: #1e3a8a !important; }
.text-montesoft-accent { color: #dc2626 !important; }
.bg-montesoft-primary { background-color: #1e3a8a !important; }
.bg-montesoft-accent { background-color: #dc2626 !important; }

/* Toast custom */
.Vue-Toastification__toast--success {
  background-color: #10b981 !important;
}
.Vue-Toastification__toast--error {
  background-color: #ef4444 !important;
}
MAINCSS

# COMPONENT: LoadingSpinner
mkdir -p src/components/common
cat > src/components/common/LoadingSpinner.vue << 'LOADING'
<template>
  <div class="text-center pa-4">
    <v-progress-circular
      indeterminate
      :color="color"
      :size="size"
    />
    <p v-if="text" class="mt-2 text-body-2 text-grey">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  color?: string
  size?: number
  text?: string
}>()
</script>
LOADING

# VIEW: LoginView
mkdir -p src/views/Auth
cat > src/views/Auth/LoginView.vue << 'LOGINVIEW'
<template>
  <v-container fluid class="fill-height pa-0">
    <v-row no-gutters class="fill-height">
      <!-- Lado izquierdo - Imagen -->
      <v-col cols="12" md="6" class="d-none d-md-flex" style="position: relative; overflow: hidden;">
        <div style="position: absolute; inset: 0; background: linear-gradient(135deg, #0d1117 0%, #1e3a8a 50%, #0d1117 100%);"></div>
        <div style="position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding: 3rem; z-index: 1;">
          <div class="text-h3 font-weight-bold text-white mb-4">Siempre cerca,<br>Tecnología avanzada</div>
          <div class="text-h6 text-grey-lighten-1">Sistema de Parqueadero Inteligente</div>
        </div>
      </v-col>

      <!-- Lado derecho - Formulario -->
      <v-col cols="12" md="6" class="d-flex align-center justify-center" style="background-color: #f8fafc;">
        <v-card flat max-width="450" class="pa-8" style="background: white; box-shadow: 0 10px 40px rgba(0,0,0,0.1); border-radius: 12px;">
          <div class="text-center mb-8">
            <div class="text-h4 font-weight-bold text-montesoft-primary mb-2">Bienvenido</div>
            <div class="text-body-1 text-grey">Ingresa tus credenciales para continuar</div>
          </div>

          <v-form @submit.prevent="handleLogin">
            <v-text-field
              v-model="form.username"
              label="Usuario o Email"
              prepend-inner-icon="mdi-account"
              variant="outlined"
              density="comfortable"
              class="mb-4"
              :error-messages="errors.username"
            />
            
            <v-text-field
              v-model="form.password"
              label="Contraseña"
              prepend-inner-icon="mdi-lock"
              :type="showPassword ? 'text' : 'password'"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showPassword = !showPassword"
              variant="outlined"
              density="comfortable"
              class="mb-2"
              :error-messages="errors.password"
            />

            <div class="text-right mb-6">
              <a href="#" class="text-decoration-none text-primary text-body-2">¿Olvidaste tu contraseña?</a>
            </div>

            <v-btn
              type="submit"
              block
              size="large"
              color="primary"
              class="mb-3"
              :loading="loading"
            >
              ENTRAR
            </v-btn>

            <v-btn
              block
              size="large"
              variant="outlined"
              color="grey"
              @click="$router.push('/')"
            >
              CANCELAR
            </v-btn>
          </v-form>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const form = ref({ username: '', password: '' })
const errors = ref({ username: '', password: '' })
const loading = ref(false)
const showPassword = ref(false)

async function handleLogin() {
  errors.value = { username: '', password: '' }
  
  if (!form.value.username) {
    errors.value.username = 'El usuario es requerido'
    return
  }
  if (!form.value.password) {
    errors.value.password = 'La contraseña es requerida'
    return
  }

  loading.value = true
  try {
    await authStore.login(form.value)
    toast.success('¡Bienvenido!')
    router.push('/admin')
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Credenciales inválidas')
  } finally {
    loading.value = false
  }
}
</script>
LOGINVIEW

echo "✅ Estilos, Componentes y Vista de Login creados"
# VIEW: HomePage (Landing)
mkdir -p src/views/Public
cat > src/views/Public/HomePage.vue << 'HOMEPAGE'
<template>
  <div>
    <!-- Navbar -->
    <v-app-bar elevation="0" color="primary" dark height="64">
      <v-container class="d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <span class="text-h5 font-weight-bold">Monte<span style="color:#dc2626">soft</span></span>
        </div>
        <div class="d-none d-md-flex ga-6">
          <a href="#" class="text-white text-decoration-none">INICIO</a>
          <a href="#" class="text-white text-decoration-none">SERVICIOS</a>
          <a href="#" class="text-white text-decoration-none">NOSOTROS</a>
          <a href="#" class="text-white text-decoration-none">CONTACTO</a>
        </div>
        <v-btn color="accent" @click="$router.push('/login')">LOGIN</v-btn>
      </v-container>
    </v-app-bar>

    <!-- Hero Section -->
    <section style="min-height: 600px; background: linear-gradient(135deg, #0d1117 0%, #1e3a8a 50%, #0d1117 100%); position: relative; display: flex; align-items: center; justify-content: center;">
      <v-container>
        <v-row align="center">
          <v-col cols="12" md="6">
            <div class="text-h2 font-weight-bold text-white mb-4">Bienvenido a tu sistema</div>
            <div class="text-h5 text-grey-lighten-1">Automatización inteligente</div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- Servicios -->
    <section class="py-16">
      <v-container>
        <div class="text-center mb-12">
          <v-chip color="orange-lighten-2" class="mb-4">🔥 Innovación Digital</v-chip>
          <div class="text-h3 font-weight-bold mb-4">Transformamos ideas<br>en <span style="color:#ff5722">soluciones digitales</span> innovadoras</div>
          <p class="text-body-1 text-grey mx-auto" style="max-width: 600px;">Creamos software personalizado que impulsa el crecimiento de tu negocio. Nuestro equipo de expertos desarrolla soluciones tecnológicas adaptadas a tus necesidades específicas.</p>
        </div>
        
        <v-row>
          <v-col cols="12" md="4">
            <v-card elevation="2" class="pa-6 text-center" height="100%">
              <v-icon size="64" color="primary" class="mb-4">mdi-laptop</v-icon>
              <div class="text-h6 font-weight-bold mb-2">Desarrollo ágil y rápido</div>
              <p class="text-grey">Metodologías modernas para resultados efectivos</p>
            </v-card>
          </v-col>
          <v-col cols="12" md="4">
            <v-card elevation="2" class="pa-6 text-center" height="100%">
              <v-icon size="64" color="success" class="mb-4">mdi-headset</v-icon>
              <div class="text-h6 font-weight-bold mb-2">Soporte técnico 24/7</div>
              <p class="text-grey">Asistencia continua para tu tranquilidad</p>
            </v-card>
          </v-col>
          <v-col cols="12" md="4">
            <v-card elevation="2" class="pa-6 text-center" height="100%">
              <v-icon size="64" color="info" class="mb-4">mdi-code-tags</v-icon>
              <div class="text-h6 font-weight-bold mb-2">Tecnologías modernas</div>
              <p class="text-grey">Las mejores herramientas del mercado</p>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- Estadísticas -->
    <section class="py-12 bg-grey-lighten-4">
      <v-container>
        <v-row>
          <v-col cols="12" md="4" class="text-center">
            <div class="text-h2 font-weight-bold text-accent">500+</div>
            <div class="text-h6 text-grey">Proyectos</div>
          </v-col>
          <v-col cols="12" md="4" class="text-center">
            <div class="text-h2 font-weight-bold text-accent">98%</div>
            <div class="text-h6 text-grey">Satisfacción</div>
          </v-col>
          <v-col cols="12" md="4" class="text-center">
            <div class="text-h2 font-weight-bold text-accent">50+</div>
            <div class="text-h6 text-grey">Clientes</div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- Footer -->
    <footer class="bg-primary white--text py-8">
      <v-container>
        <v-row>
          <v-col cols="12" md="4">
            <div class="text-h5 font-weight-bold mb-2">Monte<span style="color:#dc2626">soft</span></div>
            <p class="text-body-2">Soluciones tecnológicas innovadoras</p>
          </v-col>
          <v-col cols="12" md="4">
            <div class="text-h6 mb-2">Enlaces</div>
            <div><a href="#" class="text-white text-decoration-none">Inicio</a></div>
            <div><a href="#" class="text-white text-decoration-none">Servicios</a></div>
            <div><a href="#" class="text-white text-decoration-none">Contacto</a></div>
          </v-col>
          <v-col cols="12" md="4">
            <div class="text-h6 mb-2">Contacto</div>
            <p class="text-body-2">info@montesoft.com</p>
            <p class="text-body-2">+57 123 456 7890</p>
          </v-col>
        </v-row>
        <v-divider class="my-4 bg-white"></v-divider>
        <div class="text-center text-body-2">© 2026 Montesoft. Todos los derechos reservados.</div>
      </v-container>
    </footer>
  </div>
</template>
HOMEPAGE

echo "✅ HomePage (Landing) creada"
# VIEW: AdminLayout (con sidebar)
mkdir -p src/views
cat > src/views/AdminLayout.vue << 'ADMINLAYOUT'
<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      permanent
      @click="rail = false"
    >
      <v-list-item
        prepend-icon="mdi-parking"
        title="Montesoft"
        nav
      >
        <template v-slot:append>
          <v-btn
            icon="mdi-chevron-left"
            variant="text"
            @click.stop="rail = !rail"
          ></v-btn>
        </template>
      </v-list-item>

      <v-divider></v-divider>

      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" value="dashboard" @click="$router.push('/admin')"></v-list-item>
        <v-list-item prepend-icon="mdi-car" title="Vehículos" value="vehiculos" @click="$router.push('/admin/vehiculos')"></v-list-item>
        <v-list-item prepend-icon="mdi-clipboard-list" title="Registros" value="registros" @click="$router.push('/admin/registros')"></v-list-item>
        <v-list-item prepend-icon="mdi-account-group" title="Clientes" value="clientes" @click="$router.push('/admin/clientes')"></v-list-item>
        <v-list-item prepend-icon="mdi-cash-register" title="Caja" value="caja" @click="$router.push('/admin/caja')"></v-list-item>
        <v-list-item v-if="authStore.isAdmin" prepend-icon="mdi-account-cog" title="Usuarios" value="usuarios" @click="$router.push('/admin/usuarios')"></v-list-item>
        <v-list-item prepend-icon="mdi-chart-bar" title="Reportes" value="reportes" @click="$router.push('/admin/reportes')"></v-list-item>
      </v-list>

      <template v-slot:append>
        <div class="pa-2">
          <v-list-item>
            <template v-slot:prepend>
              <v-avatar color="primary" size="40">
                <span class="text-white">{{ authStore.user?.nombre?.charAt(0) }}</span>
              </v-avatar>
            </template>
            <v-list-item-title>{{ authStore.user?.nombre }}</v-list-item-title>
            <v-list-item-subtitle>{{ authStore.user?.rol }}</v-list-item-subtitle>
          </v-list-item>
          <v-btn block color="error" variant="tonal" @click="handleLogout">
            <v-icon start>mdi-logout</v-icon>
            Cerrar Sesión
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-app-bar elevation="1" color="white">
      <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>
      <v-spacer></v-spacer>
      <v-btn icon="mdi-bell-outline"></v-btn>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const drawer = ref(true)
const rail = ref(false)

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    'dashboard': 'Dashboard',
    'vehiculos': 'Gestión de Vehículos',
    'registros': 'Registros de Entrada/Salida',
    'clientes': 'Gestión de Clientes',
    'usuarios': 'Gestión de Usuarios',
    'caja': 'Control de Caja',
    'reportes': 'Reportes y Estadísticas'
  }
  return titles[route.name as string] || 'Sistema de Parqueadero'
})

function handleLogout() {
  authStore.logout()
  toast.info('Sesión cerrada correctamente')
  router.push('/login')
}
</script>
ADMINLAYOUT

# VIEW: Dashboard
mkdir -p src/views/Dashboard
cat > src/views/Dashboard/DashboardView.vue << 'DASHBOARD'
<template>
  <div>
    <v-row>
      <v-col cols="12" md="3">
        <v-card color="primary" dark>
          <v-card-text>
            <div class="text-h6 mb-2">Vehículos Activos</div>
            <div class="text-h3 font-weight-bold">{{ stats.vehiculosActivos }}</div>
            <v-icon size="64" style="opacity: 0.3; position: absolute; right: 16px; bottom: 16px;">mdi-car</v-icon>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card color="success" dark>
          <v-card-text>
            <div class="text-h6 mb-2">Ingresos Hoy</div>
            <div class="text-h3 font-weight-bold">{{ stats.ingresosHoy }}</div>
            <v-icon size="64" style="opacity: 0.3; position: absolute; right: 16px; bottom: 16px;">mdi-arrow-down-bold</v-icon>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card color="info" dark>
          <v-card-text>
            <div class="text-h6 mb-2">Espacios Libres</div>
            <div class="text-h3 font-weight-bold">{{ stats.espaciosDisponibles }}</div>
            <v-icon size="64" style="opacity: 0.3; position: absolute; right: 16px; bottom: 16px;">mdi-parking</v-icon>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card color="warning" dark>
          <v-card-text>
            <div class="text-h6 mb-2">Recaudado Hoy</div>
            <div class="text-h3 font-weight-bold">{{ formatCurrency(stats.totalRecaudado) }}</div>
            <v-icon size="64" style="opacity: 0.3; position: absolute; right: 16px; bottom: 16px;">mdi-cash</v-icon>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4">
      <v-col cols="12" md="8">
        <v-card>
          <v-card-title>Actividad Reciente</v-card-title>
          <v-card-text>
            <v-list>
              <v-list-item prepend-icon="mdi-arrow-down-bold" title="ABC123 ingresó" subtitle="Hace 5 minutos"></v-list-item>
              <v-list-item prepend-icon="mdi-arrow-up-bold" title="XYZ789 salió" subtitle="Hace 12 minutos"></v-list-item>
              <v-list-item prepend-icon="mdi-arrow-down-bold" title="DEF456 ingresó" subtitle="Hace 20 minutos"></v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card>
          <v-card-title>Accesos Rápidos</v-card-title>
          <v-card-text>
            <v-btn block color="primary" class="mb-2" @click="$router.push('/admin/registros/ingreso')">
              <v-icon start>mdi-plus</v-icon>
              Registrar Ingreso
            </v-btn>
            <v-btn block color="success" class="mb-2">
              <v-icon start>mdi-logout</v-icon>
              Registrar Salida
            </v-btn>
            <v-btn block color="info">
              <v-icon start>mdi-chart-line</v-icon>
              Ver Reportes
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import { formatCurrency } from '@/utils/format'
import { storeToRefs } from 'pinia'

const dashboardStore = useDashboardStore()
const { stats } = storeToRefs(dashboardStore)

onMounted(() => {
  dashboardStore.fetchStats()
  setInterval(() => dashboardStore.fetchStats(), 30000) // Actualizar cada 30 segundos
})
</script>
DASHBOARD

echo "✅ AdminLayout y Dashboard creados"
# VISTAS DE GESTIÓN
mkdir -p src/views/{Vehiculos,Registros,Clientes,Usuarios,Caja,Reportes}

# Vehiculos List
cat > src/views/Vehiculos/VehiculosList.vue << 'VEHICULOSLIST'
<template>
  <div>
    <v-card>
      <v-card-title class="d-flex justify-space-between align-center">
        <span>Lista de Vehículos</span>
        <v-btn color="primary" @click="dialog = true">
          <v-icon start>mdi-plus</v-icon>
          Nuevo Vehículo
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          label="Buscar por placa..."
          variant="outlined"
          density="compact"
          hide-details
          class="mb-4"
        ></v-text-field>
        
        <v-data-table
          :headers="headers"
          :items="vehiculos"
          :loading="loading"
        >
          <template v-slot:item.tipo="{ item }">
            <v-chip :color="getColorTipo(item.tipo)" size="small">
              {{ item.tipo }}
            </v-chip>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn icon="mdi-eye" size="small" variant="text"></v-btn>
            <v-btn icon="mdi-pencil" size="small" variant="text"></v-btn>
            <v-btn icon="mdi-delete" size="small" variant="text" color="error"></v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-card-title>Nuevo Vehículo</v-card-title>
        <v-card-text>
          <v-form>
            <v-text-field label="Placa" variant="outlined" density="compact" class="mb-3"></v-text-field>
            <v-select label="Tipo" :items="['AUTO', 'MOTO', 'CAMIONETA', 'CAMION']" variant="outlined" density="compact" class="mb-3"></v-select>
            <v-text-field label="Marca" variant="outlined" density="compact" class="mb-3"></v-text-field>
            <v-text-field label="Modelo" variant="outlined" density="compact" class="mb-3"></v-text-field>
            <v-text-field label="Color" variant="outlined" density="compact" class="mb-3"></v-text-field>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const search = ref('')
const dialog = ref(false)
const loading = ref(false)
const vehiculos = ref([
  { placa: 'ABC123', tipo: 'AUTO', marca: 'Toyota', modelo: 'Corolla', color: 'Blanco' },
  { placa: 'XYZ789', tipo: 'MOTO', marca: 'Yamaha', modelo: 'MT-03', color: 'Negro' }
])

const headers = [
  { title: 'Placa', key: 'placa' },
  { title: 'Tipo', key: 'tipo' },
  { title: 'Marca', key: 'marca' },
  { title: 'Modelo', key: 'modelo' },
  { title: 'Color', key: 'color' },
  { title: 'Acciones', key: 'actions', sortable: false }
]

function getColorTipo(tipo: string) {
  const colors: Record<string, string> = {
    'AUTO': 'primary',
    'MOTO': 'success',
    'CAMIONETA': 'info',
    'CAMION': 'warning'
  }
  return colors[tipo] || 'grey'
}
</script>
VEHICULOSLIST

# Registros Activos
cat > src/views/Registros/RegistrosActivos.vue << 'REGISTROS'
<template>
  <div>
    <v-card>
      <v-card-title>Vehículos en el Parqueadero</v-card-title>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="registros"
          :loading="loading"
        >
          <template v-slot:item.tipo_vehiculo="{ item }">
            <v-chip :color="getColorTipo(item.tipo_vehiculo)" size="small">
              {{ item.tipo_vehiculo }}
            </v-chip>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn color="success" size="small">
              <v-icon start>mdi-logout</v-icon>
              Registrar Salida
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const loading = ref(false)
const registros = ref([])

const headers = [
  { title: 'Ticket', key: 'ticket_numero' },
  { title: 'Placa', key: 'vehiculo.placa' },
  { title: 'Tipo', key: 'tipo_vehiculo' },
  { title: 'Puesto', key: 'puesto.numero' },
  { title: 'Hora Ingreso', key: 'hora_ingreso' },
  { title: 'Acciones', key: 'actions', sortable: false }
]

function getColorTipo(tipo: string) {
  return tipo === 'MOTO' ? 'success' : 'primary'
}

async function fetchRegistros() {
  loading.value = true
  try {
    const { data } = await api.get('/api/registros/activos')
    registros.value = data
  } finally {
    loading.value = false
  }
}

onMounted(fetchRegistros)
</script>
REGISTROS

# Ingresar Vehículo
cat > src/views/Registros/IngresarVehiculo.vue << 'INGRESO'
<template>
  <v-card max-width="600" class="mx-auto">
    <v-card-title>Registrar Ingreso de Vehículo</v-card-title>
    <v-card-text>
      <v-form @submit.prevent="handleSubmit">
        <v-text-field
          v-model="form.placa"
          label="Placa del Vehículo"
          variant="outlined"
          prepend-inner-icon="mdi-car"
          :error-messages="errors.placa"
          class="mb-4"
        ></v-text-field>

        <v-select
          v-model="form.tipo_vehiculo"
          label="Tipo de Vehículo"
          :items="tiposVehiculo"
          variant="outlined"
          prepend-inner-icon="mdi-car-side"
          :error-messages="errors.tipo_vehiculo"
          class="mb-4"
        ></v-select>

        <v-textarea
          v-model="form.observaciones"
          label="Observaciones (opcional)"
          variant="outlined"
          rows="3"
          class="mb-4"
        ></v-textarea>

        <v-btn type="submit" block color="primary" size="large" :loading="loading">
          <v-icon start>mdi-check</v-icon>
          Registrar Ingreso
        </v-btn>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const router = useRouter()
const toast = useToast()

const form = ref({ placa: '', tipo_vehiculo: '', observaciones: '' })
const errors = ref({ placa: '', tipo_vehiculo: '' })
const loading = ref(false)
const tiposVehiculo = ['AUTO', 'MOTO', 'CAMIONETA', 'CAMION']

async function handleSubmit() {
  errors.value = { placa: '', tipo_vehiculo: '' }
  
  if (!form.value.placa) {
    errors.value.placa = 'La placa es requerida'
    return
  }
  if (!form.value.tipo_vehiculo) {
    errors.value.tipo_vehiculo = 'El tipo de vehículo es requerido'
    return
  }

  loading.value = true
  try {
    const { data } = await api.post('/api/registros/ingreso', form.value)
    toast.success(\`Ingreso registrado. Ticket: \${data.ticket_numero}\`)
    router.push('/admin/registros')
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Error al registrar ingreso')
  } finally {
    loading.value = false
  }
}
</script>
INGRESO

# Clientes List (stub)
cat > src/views/Clientes/ClientesList.vue << 'CLIENTES'
<template>
  <v-card>
    <v-card-title>Gestión de Clientes</v-card-title>
    <v-card-text>
      <v-alert type="info" variant="tonal">
        Módulo en desarrollo. Próximamente: gestión completa de clientes y suscripciones.
      </v-alert>
    </v-card-text>
  </v-card>
</template>
CLIENTES

# Usuarios List (stub)
cat > src/views/Usuarios/UsuariosList.vue << 'USUARIOS'
<template>
  <v-card>
    <v-card-title>Gestión de Usuarios</v-card-title>
    <v-card-text>
      <v-alert type="warning" variant="tonal">
        Acceso restringido solo para administradores.
      </v-alert>
    </v-card-text>
  </v-card>
</template>
USUARIOS

# Caja (stub)
cat > src/views/Caja/TurnoActual.vue << 'CAJA'
<template>
  <v-card>
    <v-card-title>Control de Caja</v-card-title>
    <v-card-text>
      <v-alert type="info" variant="tonal">
        Módulo en desarrollo. Próximamente: apertura/cierre de turnos, control de efectivo.
      </v-alert>
    </v-card-text>
  </v-card>
</template>
CAJA

# Reportes (stub)
cat > src/views/Reportes/ReportesView.vue << 'REPORTES'
<template>
  <v-card>
    <v-card-title>Reportes y Estadísticas</v-card-title>
    <v-card-text>
      <v-alert type="info" variant="tonal">
        Módulo en desarrollo. Próximamente: reportes detallados, gráficos y exportación a Excel/PDF.
      </v-alert>
    </v-card-text>
  </v-card>
</template>
REPORTES

echo "✅ Todas las vistas creadas"
echo ""
echo "🎉 PROYECTO COMPLETO GENERADO"
