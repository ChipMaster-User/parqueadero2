<template>
  <div class="dashboard-container">
    
    <!-- Barra de Bienvenida -->
    <div class="welcome-bar mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-1">
          Bienvenido de nuevo, {{ authStore.user?.nombre }} 👋
        </h1>
        <p class="text-body-1 text-grey-darken-1">
          {{ getCurrentDate() }}
        </p>
      </div>
      <div class="d-flex ga-3">
        <v-btn color="primary" variant="flat" rounded="lg" @click="$router.push('/admin/registros/ingreso')">
          <v-icon start>mdi-plus-circle</v-icon>
          Registrar Entrada
        </v-btn>
        <v-btn color="success" variant="flat" rounded="lg">
          <v-icon start>mdi-exit-to-app</v-icon>
          Registrar Salida
        </v-btn>
      </div>
    </div>

    <!-- Stats Cards -->
    <v-row class="mb-6">
      <v-col cols="12" sm="6" md="3" v-for="(stat, i) in statsCards" :key="i">
        <v-card 
          :style="{ 
            background: stat.gradient,
            borderLeft: '4px solid ' + stat.borderColor 
          }"
          class="stat-card pa-4"
          elevation="2"
          rounded="lg"
        >
          <div class="d-flex justify-space-between align-center">
            <div>
              <p class="text-caption text-white mb-1 font-weight-medium">{{ stat.title }}</p>
              <h2 class="text-h4 font-weight-bold text-white mb-0">{{ stat.value }}</h2>
              <p class="text-caption text-white mt-1" style="opacity: 0.9;">
                <v-icon size="small" class="mr-1">{{ stat.trendIcon }}</v-icon>
                {{ stat.trend }}
              </p>
            </div>
            <v-avatar :color="stat.avatarColor" size="56">
              <v-icon size="28" color="white">{{ stat.icon }}</v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Métricas Secundarias -->
    <v-row class="mb-6">
      <v-col cols="12" sm="6" md="3" v-for="(metric, i) in secondaryMetrics" :key="i">
        <v-card 
          class="metric-card pa-4 text-center" 
          elevation="1"
          rounded="xl"
          :style="{ borderTop: '3px solid ' + metric.color }"
        >
          <v-avatar :color="metric.color + '20'" size="48" class="mb-3">
            <v-icon :color="metric.color" size="24">{{ metric.icon }}</v-icon>
          </v-avatar>
          <p class="text-caption text-grey-darken-1 mb-1">{{ metric.label }}</p>
          <h3 class="text-h5 font-weight-bold" :style="{ color: metric.color }">
            {{ metric.value }}
          </h3>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <!-- Actividad Reciente -->
      <v-col cols="12" md="8">
        <v-card elevation="2" rounded="xl" class="pa-4">
          <div class="d-flex justify-space-between align-center mb-4">
            <div>
              <h3 class="text-h6 font-weight-bold">Actividad Reciente</h3>
              <p class="text-caption text-grey-darken-1">Últimos movimientos del día</p>
            </div>
            <v-btn variant="text" color="primary" size="small">
              Ver Todo
              <v-icon end size="small">mdi-arrow-right</v-icon>
            </v-btn>
          </div>

          <v-list class="pa-0">
            <v-list-item
              v-for="(activity, i) in recentActivities"
              :key="i"
              class="activity-item px-3 py-3 mb-2 rounded-lg"
              :class="activity.type === 'entrada' ? 'bg-blue-lighten-5' : 'bg-green-lighten-5'"
            >
              <template v-slot:prepend>
                <v-avatar :color="activity.type === 'entrada' ? 'blue' : 'green'" size="40">
                  <v-icon color="white" size="20">
                    {{ activity.type === 'entrada' ? 'mdi-arrow-down-bold' : 'mdi-arrow-up-bold' }}
                  </v-icon>
                </v-avatar>
              </template>

              <v-list-item-title class="font-weight-bold">
                {{ activity.placa }}
              </v-list-item-title>
              <v-list-item-subtitle>
                {{ activity.tipo }} • {{ activity.puesto }}
              </v-list-item-subtitle>

              <template v-slot:append>
                <div class="text-right">
                  <p class="text-caption text-grey-darken-1 mb-0">{{ activity.hora }}</p>
                  <v-chip 
                    size="small" 
                    :color="activity.type === 'entrada' ? 'blue' : 'green'"
                    variant="flat"
                    class="mt-1"
                  >
                    {{ activity.type === 'entrada' ? 'Entrada' : 'Salida' }}
                  </v-chip>
                </div>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>

      <!-- Panel Lateral -->
      <v-col cols="12" md="4">
        
        <!-- Accesos Rápidos -->
        <v-card elevation="2" rounded="xl" class="pa-4 mb-4">
          <h3 class="text-h6 font-weight-bold mb-4">Accesos Rápidos</h3>
          
          <v-btn 
            v-for="(action, i) in quickActions" 
            :key="i"
            block 
            :color="action.color" 
            variant="flat"
            size="large"
            rounded="lg"
            class="mb-3 text-left justify-start"
            @click="$router.push(action.route)"
          >
            <v-icon start>{{ action.icon }}</v-icon>
            {{ action.label }}
            <v-spacer></v-spacer>
            <v-icon size="small">mdi-chevron-right</v-icon>
          </v-btn>
        </v-card>

        <!-- Estado de Caja -->
        <v-card 
          elevation="2" 
          rounded="xl" 
          class="pa-4"
          style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        >
          <div class="text-white">
            <div class="d-flex align-center mb-3">
              <v-icon color="white" class="mr-2">mdi-cash-register</v-icon>
              <h3 class="text-h6 font-weight-bold">Estado de Caja</h3>
            </div>
            
            <div class="mb-4">
              <p class="text-caption mb-1" style="opacity: 0.9;">Efectivo Actual</p>
              <h2 class="text-h4 font-weight-bold">{{ formatCurrency(cajaActual) }}</h2>
            </div>

            <v-divider class="my-3" style="opacity: 0.3; border-color: white;"></v-divider>

            <div class="d-flex justify-space-between mb-2">
              <span class="text-body-2">Ingresos Hoy:</span>
              <span class="font-weight-bold">{{ formatCurrency(stats.totalRecaudado) }}</span>
            </div>
            <div class="d-flex justify-space-between">
              <span class="text-body-2">Transacciones:</span>
              <span class="font-weight-bold">{{ stats.ingresosHoy }}</span>
            </div>
          </div>
        </v-card>

      </v-col>
    </v-row>

    <!-- Gráfico de Ingresos (opcional) -->
    <v-row class="mt-6">
      <v-col cols="12">
        <v-card elevation="2" rounded="xl" class="pa-4">
          <h3 class="text-h6 font-weight-bold mb-4">Estadísticas de la Semana</h3>
          <div class="chart-placeholder">
            <p class="text-center text-grey-darken-1">
              <v-icon size="48" color="grey-lighten-1">mdi-chart-line</v-icon>
              <br>
              Gráfico de ingresos próximamente
            </p>
          </div>
        </v-card>
      </v-col>
    </v-row>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { formatCurrency } from '@/utils/format'
import { storeToRefs } from 'pinia'

const authStore = useAuthStore()
const dashboardStore = useDashboardStore()
const { stats } = storeToRefs(dashboardStore)

const cajaActual = ref(1250000)

const statsCards = computed(() => [
  {
    title: 'Vehículos Activos',
    value: stats.value.vehiculosActivos || 0,
    icon: 'mdi-car-multiple',
    trend: '+12% vs ayer',
    trendIcon: 'mdi-trending-up',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderColor: '#764ba2',
    avatarColor: '#5a67d8'
  },
  {
    title: 'Ingresos Hoy',
    value: stats.value.ingresosHoy || 0,
    icon: 'mdi-arrow-down-bold',
    trend: 'Última hora: 5',
    trendIcon: 'mdi-clock-outline',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    borderColor: '#f5576c',
    avatarColor: '#e74c3c'
  },
  {
    title: 'Espacios Libres',
    value: stats.value.espaciosDisponibles || 52,
    icon: 'mdi-parking',
    trend: 'Total: 52 puestos',
    trendIcon: 'mdi-information-outline',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    borderColor: '#00f2fe',
    avatarColor: '#3498db'
  },
  {
    title: 'Recaudado Hoy',
    value: formatCurrency(stats.value.totalRecaudado || 0),
    icon: 'mdi-cash-multiple',
    trend: '+18% vs ayer',
    trendIcon: 'mdi-trending-up',
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    borderColor: '#38f9d7',
    avatarColor: '#2ecc71'
  }
])

const secondaryMetrics = [
  {
    label: 'Autos',
    value: '24',
    icon: 'mdi-car-side',
    color: '#3498db'
  },
  {
    label: 'Motos',
    value: '18',
    icon: 'mdi-motorbike',
    color: '#e74c3c'
  },
  {
    label: 'Camionetas',
    value: '8',
    icon: 'mdi-truck',
    color: '#f39c12'
  },
  {
    label: 'Otros',
    value: '2',
    icon: 'mdi-van-passenger',
    color: '#9b59b6'
  }
]

const recentActivities = ref([
  {
    placa: 'ABC123',
    tipo: 'AUTO',
    puesto: 'A-15',
    hora: 'Hace 5 min',
    type: 'entrada'
  },
  {
    placa: 'XYZ789',
    tipo: 'MOTO',
    puesto: 'M-08',
    hora: 'Hace 12 min',
    type: 'salida'
  },
  {
    placa: 'DEF456',
    tipo: 'CAMIONETA',
    puesto: 'A-23',
    hora: 'Hace 18 min',
    type: 'entrada'
  },
  {
    placa: 'GHI789',
    tipo: 'AUTO',
    puesto: 'A-07',
    hora: 'Hace 25 min',
    type: 'entrada'
  },
  {
    placa: 'JKL012',
    tipo: 'MOTO',
    puesto: 'M-12',
    hora: 'Hace 32 min',
    type: 'salida'
  }
])

const quickActions = [
  {
    label: 'Gestión de Vehículos',
    icon: 'mdi-car-multiple',
    color: 'primary',
    route: '/admin/vehiculos'
  },
  {
    label: 'Ver Registros',
    icon: 'mdi-clipboard-list',
    color: 'info',
    route: '/admin/registros'
  },
  {
    label: 'Control de Caja',
    icon: 'mdi-cash-register',
    color: 'success',
    route: '/admin/caja'
  },
  {
    label: 'Reportes',
    icon: 'mdi-chart-bar',
    color: 'warning',
    route: '/admin/reportes'
  }
]

function getCurrentDate() {
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }
  return new Date().toLocaleDateString('es-ES', options)
}

onMounted(() => {
  dashboardStore.fetchStats()
  // Actualizar cada 30 segundos
  setInterval(() => {
    dashboardStore.fetchStats()
  }, 30000)
})
</script>

<style scoped>
.dashboard-container {
  padding: 24px;
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
}

.welcome-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.stat-card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15) !important;
}

.metric-card {
  transition: transform 0.2s, box-shadow 0.2s;
  background: white;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

.activity-item {
  transition: background-color 0.2s;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }

  .welcome-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .welcome-bar .d-flex {
    width: 100%;
    flex-direction: column;
  }
}
</style>
