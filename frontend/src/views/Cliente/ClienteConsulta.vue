<template>
  <v-container class="py-8 cliente-page" style="max-width: 1060px;">
    <div class="hero mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold mb-1">Consulta de Cliente</h1>
        <p class="text-body-2 text-grey-darken-1 mb-0">
          Consulta tu ticket o calcula el valor por placa.
        </p>
      </div>
      <v-btn color="error" variant="tonal" @click="handleLogout">
        Cerrar sesion
      </v-btn>
    </div>

    <v-row>
      <v-col cols="12" md="6">
        <v-card class="pa-4 action-card" elevation="2">
          <h3 class="text-h6 font-weight-bold mb-3">Calcular tarifa por placa</h3>
          <v-form @submit.prevent="calcularTarifa">
            <v-text-field
              v-model="placa"
              label="Placa"
              variant="outlined"
              prepend-inner-icon="mdi-car"
              class="mb-3"
            />
            <v-btn color="primary" block :loading="loadingTarifa" type="submit">
              Calcular
            </v-btn>
          </v-form>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card class="pa-4 action-card" elevation="2">
          <h3 class="text-h6 font-weight-bold mb-3">Buscar ticket</h3>
          <v-form @submit.prevent="buscarTicket">
            <v-text-field
              v-model="ticket"
              label="Numero de ticket"
              variant="outlined"
              prepend-inner-icon="mdi-ticket"
              class="mb-3"
            />
            <v-btn color="primary" block :loading="loadingTicket" type="submit">
              Buscar
            </v-btn>
          </v-form>
        </v-card>
      </v-col>
    </v-row>

    <ClienteCards
      :config="configuracion"
      :tarifa-result="tarifaResult"
      :ticket-result="ticketResult"
    />
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useConfiguracionStore } from '@/stores/configuracion'
import { storeToRefs } from 'pinia'
import ClienteCards from '@/components/cliente/ClienteCards.vue'

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const configuracionStore = useConfiguracionStore()
const { configuracion } = storeToRefs(configuracionStore)

const placa = ref('')
const ticket = ref('')

const loadingTarifa = ref(false)
const loadingTicket = ref(false)

const tarifaResult = ref<any>(null)
const ticketResult = ref<any>(null)

async function calcularTarifa() {
  if (!placa.value.trim()) {
    toast.warning('Ingresa una placa')
    return
  }

  loadingTarifa.value = true
  try {
    const { data } = await api.post('/api/registros/calcular-tarifa', {
      placa: placa.value.trim()
    })
    tarifaResult.value = data
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'No se pudo calcular la tarifa')
  } finally {
    loadingTarifa.value = false
  }
}

async function buscarTicket() {
  if (!ticket.value.trim()) {
    toast.warning('Ingresa un ticket')
    return
  }

  loadingTicket.value = true
  try {
    const { data } = await api.get('/api/registros/ticket/' + ticket.value.trim())
    ticketResult.value = data
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'No se encontro el ticket')
  } finally {
    loadingTicket.value = false
  }
}

function handleLogout() {
  authStore.logout()
  router.push('/login')
}

onMounted(async () => {
  try {
    await configuracionStore.fetchConfiguracion()
  } catch {
    // La vista puede renderizar con fallback.
  }
})
</script>

<style scoped>
.cliente-page {
  position: relative;
}

.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.action-card {
  border: 1px solid #e5e7eb;
  position: relative;
  overflow: hidden;
  animation: fadeUp 280ms ease-out;
}

.action-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(125deg, rgba(29, 78, 216, 0.06), transparent 55%);
  pointer-events: none;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 700px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
