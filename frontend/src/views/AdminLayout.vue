<template>
  <v-app>
    <!-- Sidebar -->
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      permanent
      :width="280"
      color="#1a1f37"
      class="sidebar-custom"
    >
      <!-- Logo y Header -->
      <div class="sidebar-header pa-4">
        <div class="d-flex align-center justify-space-between">
          <div v-if="!rail" class="logo-container">
            <h2 class="text-h5 font-weight-bold text-white">
              Monte<span style="color:#ff0000">soft</span>
            </h2>
            <p class="text-caption text-grey-lighten-1 mt-1">Sistema de Parqueadero</p>
          </div>
          <v-btn
            icon
            variant="text"
            size="small"
            @click="rail = !rail"
          >
            <v-icon color="white">{{ rail ? 'mdi-menu' : 'mdi-menu-open' }}</v-icon>
          </v-btn>
        </div>
      </div>

      <v-divider class="sidebar-divider"></v-divider>

      <!-- Perfil de Usuario -->
      <div v-if="!rail" class="user-profile pa-4">
        <div class="d-flex align-center">
          <v-avatar color="primary" size="48">
            <span class="text-h6 font-weight-bold text-white">
              {{ authStore.user?.nombre?.charAt(0) }}
            </span>
          </v-avatar>
          <div class="ml-3">
            <p class="text-body-2 font-weight-bold text-white mb-0">
              {{ authStore.user?.nombre }}
            </p>
            <p class="text-caption text-grey-lighten-1">
              {{ authStore.user?.rol }}
            </p>
          </div>
        </div>
      </div>

      <v-divider class="sidebar-divider"></v-divider>

      <!-- Menú de Navegación -->
      <v-list class="sidebar-menu pa-2" nav>
        <v-list-item
          v-for="item in menuItems"
          :key="item.title"
          :value="item.value"
          :to="item.route"
          :prepend-icon="item.icon"
          rounded="lg"
          class="menu-item mb-1"
          active-class="menu-item-active"
        >
          <v-list-item-title class="text-white">{{ item.title }}</v-list-item-title>
        </v-list-item>
      </v-list>

      <!-- Botón de Logout -->
      <template v-slot:append>
        <div class="pa-4">
          <v-btn
            block
            color="error"
            variant="tonal"
            @click="handleLogout"
            :class="{ 'px-2': rail }"
          >
            <v-icon :start="!rail">mdi-logout</v-icon>
            <span v-if="!rail">Cerrar Sesión</span>
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- App Bar Superior -->
    <v-app-bar 
      elevation="0" 
      color="white"
      class="top-bar"
      :style="{ paddingLeft: rail ? '80px' : '280px' }"
    >
      <v-app-bar-title class="text-h6 font-weight-bold">
        {{ pageTitle }}
      </v-app-bar-title>

      <v-spacer></v-spacer>

      <!-- Búsqueda -->
      <v-text-field
        v-model="searchQuery"
        prepend-inner-icon="mdi-magnify"
        placeholder="Buscar..."
        variant="outlined"
        density="compact"
        hide-details
        class="search-field mr-4"
        style="max-width: 300px;"
      ></v-text-field>

      <!-- Notificaciones -->
      <v-btn icon variant="text">
        <v-badge color="error" content="3" offset-x="2" offset-y="2">
          <v-icon>mdi-bell-outline</v-icon>
        </v-badge>
      </v-btn>

      <!-- Configuración -->
      <v-btn 
        v-if="authStore.isAdmin" 
        icon 
        variant="text"
        @click="$router.push('/admin/configuracion')"
      >
        <v-icon>mdi-cog-outline</v-icon>
      </v-btn>

      <!-- Perfil Dropdown -->
      <v-menu>
        <template v-slot:activator="{ props }">
          <v-btn icon v-bind="props" class="ml-2">
            <v-avatar color="primary" size="36">
              <span class="text-body-2 font-weight-bold text-white">
                {{ authStore.user?.nombre?.charAt(0) }}
              </span>
            </v-avatar>
          </v-btn>
        </template>
        <v-list>
          <v-list-item @click="$router.push('/admin/perfil')">
            <template v-slot:prepend>
              <v-icon>mdi-account</v-icon>
            </template>
            <v-list-item-title>Mi Perfil</v-list-item-title>
          </v-list-item>
          <v-list-item @click="handleLogout">
            <template v-slot:prepend>
              <v-icon color="error">mdi-logout</v-icon>
            </template>
            <v-list-item-title>Cerrar Sesión</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- Contenido Principal -->
    <v-main :style="{ paddingLeft: rail ? '80px' : '280px' }">
      <router-view />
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
const searchQuery = ref('')

const menuItems = computed(() => {
  const items = [
    {
      title: 'Dashboard',
      icon: 'mdi-view-dashboard',
      route: '/admin',
      value: 'dashboard'
    },
    {
      title: 'Vehículos',
      icon: 'mdi-car-multiple',
      route: '/admin/vehiculos',
      value: 'vehiculos'
    },
    {
      title: 'Registros',
      icon: 'mdi-clipboard-list',
      route: '/admin/registros',
      value: 'registros'
    },
    {
      title: 'Clientes',
      icon: 'mdi-account-group',
      route: '/admin/clientes',
      value: 'clientes'
    },
    {
      title: 'Caja',
      icon: 'mdi-cash-register',
      route: '/admin/caja',
      value: 'caja'
    },
    {
      title: 'Reportes',
      icon: 'mdi-chart-bar',
      route: '/admin/reportes',
      value: 'reportes'
    },
    {
      title: 'Impresion',
      icon: 'mdi-printer',
      route: '/admin/impresion',
      value: 'impresion'
    }
  ]

  if (authStore.isAdmin) {
    items.push({
      title: 'Usuarios',
      icon: 'mdi-account-cog',
      route: '/admin/usuarios',
      value: 'usuarios'
    })
  }

   if (authStore.isAdmin) {
    items.push({
      title: 'Configuración',
      icon: 'mdi-cog',
      route: '/admin/configuracion',
      value: 'configuracion'
    })
  }

  return items
})

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    'dashboard': 'Dashboard',
    'vehiculos': 'Gestión de Vehículos',
    'registros': 'Registros',
    'clientes': 'Gestión de Clientes',
    'usuarios': 'Gestión de Usuarios',
    'caja': 'Control de Caja',
    'reportes': 'Reportes y Estadísticas',
    'impresion': 'Impresión de Facturas',
    'configuracion': 'Configuración del Sistema'
  }
  return titles[route.name as string] || 'Sistema de Parqueadero'
})

function handleLogout() {
  authStore.logout()
  toast.info('Sesión cerrada correctamente')
  router.push('/login')
}
</script>

<style scoped>
/* Sidebar personalizado */
.sidebar-custom {
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.sidebar-header {
  background: rgba(255, 255, 255, 0.05);
}

.sidebar-divider {
  opacity: 0.1;
  border-color: white;
}

.user-profile {
  background: rgba(255, 255, 255, 0.05);
}

/* Menú items */
.menu-item {
  margin: 2px 0;
  transition: all 0.2s;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}

.menu-item-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

/* Top bar */
.top-bar {
  border-bottom: 1px solid #e0e0e0;
  transition: padding-left 0.2s;
}

.search-field {
  border-radius: 24px;
}

/* Main content */
.v-main {
  background: #f5f7fa;
  transition: padding-left 0.2s;
}

/* Responsive */
@media (max-width: 1280px) {
  .search-field {
    max-width: 200px !important;
  }
}

@media (max-width: 960px) {
  .top-bar {
    padding-left: 0 !important;
  }
  
  .v-main {
    padding-left: 0 !important;
  }

  .sidebar-custom {
    position: fixed !important;
  }
}
</style>
