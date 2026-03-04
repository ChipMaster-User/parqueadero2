<template>
  <div class="salida-container pa-6">
    
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold mb-2">Registrar Salida</h1>
      <p class="text-body-1 text-grey-darken-1">
        Busca el vehículo y procesa la salida del parqueadero
      </p>
    </div>

    <v-row>
      
      <!-- Columna Izquierda - Búsqueda y Cálculo -->
      <v-col cols="12" md="7">
        
        <!-- Card de Búsqueda -->
        <v-card elevation="2" rounded="xl" class="pa-6 mb-4">
          <h3 class="text-h6 font-weight-bold mb-4">Buscar Vehículo</h3>
          
          <v-form @submit.prevent="buscarVehiculo">
            <v-text-field
              v-model="placa"
              label="Placa del vehículo"
              prepend-inner-icon="mdi-car"
              variant="outlined"
              density="comfortable"
              :disabled="mostrarCalculo"
              class="mb-3"
              hint="Ingresa la placa para calcular el valor"
              persistent-hint
            >
              <template v-slot:append>
                <v-btn
                  v-if="!mostrarCalculo"
                  color="primary"
                  @click="buscarVehiculo"
                  :loading="buscando"
                >
                  <v-icon start>mdi-magnify</v-icon>
                  Buscar
                </v-btn>
                <v-btn
                  v-else
                  color="grey"
                  variant="outlined"
                  @click="reiniciar"
                >
                  <v-icon start>mdi-refresh</v-icon>
                  Nuevo
                </v-btn>
              </template>
            </v-text-field>
          </v-form>
        </v-card>

        <!-- Card de Información del Vehículo -->
        <v-card 
          v-if="mostrarCalculo && vehiculoInfo" 
          elevation="2" 
          rounded="xl" 
          class="pa-6"
        >
          <h3 class="text-h6 font-weight-bold mb-4">Información del Vehículo</h3>

          <v-row>
            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Placa</p>
                <p class="text-h6 font-weight-bold">{{ vehiculoInfo.placa }}</p>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Tipo</p>
                <v-chip :color="getTipoColor(vehiculoInfo.tipo_vehiculo)" size="small">
                  {{ vehiculoInfo.tipo_vehiculo }}
                </v-chip>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Marca / Modelo</p>
                <p class="text-body-1">{{ vehiculoInfo.marca }} {{ vehiculoInfo.modelo }}</p>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Color</p>
                <p class="text-body-1">{{ vehiculoInfo.color }}</p>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Puesto</p>
                <p class="text-body-1">{{ vehiculoInfo.puesto_numero }}</p>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Ticket #</p>
                <p class="text-body-1 font-weight-bold">{{ vehiculoInfo.ticket_numero }}</p>
              </div>
            </v-col>
          </v-row>

          <v-divider class="my-4"></v-divider>

          <!-- Tiempos -->
          <v-row>
            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Hora de Entrada</p>
                <p class="text-body-1">{{ formatDateTime(vehiculoInfo.fecha_entrada) }}</p>
              </div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="info-item mb-3">
                <p class="text-caption text-grey-darken-1 mb-1">Hora Actual</p>
                <p class="text-body-1">{{ horaActual }}</p>
              </div>
            </v-col>

            <v-col cols="12">
              <v-alert type="info" variant="tonal" density="compact">
                <div class="d-flex align-center">
                  <v-icon class="mr-2">mdi-clock-outline</v-icon>
                  <strong>Tiempo total: {{ tiempoInfo?.texto || '-' }}</strong>
                </div>
              </v-alert>
            </v-col>
          </v-row>

        </v-card>

      </v-col>

      <!-- Columna Derecha - Resumen y Pago -->
      <v-col cols="12" md="5">
        
        <!-- Card de Total a Pagar -->
        <v-card 
          v-if="mostrarCalculo && tarifaInfo" 
          elevation="4" 
          rounded="xl" 
          class="pa-6"
          style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        >
          <div class="text-white">
            <div class="d-flex align-center mb-3">
              <v-icon color="white" class="mr-2" size="32">mdi-cash-register</v-icon>
              <h3 class="text-h5 font-weight-bold">Resumen de Pago</h3>
            </div>

            <v-divider class="my-4" style="opacity: 0.3; border-color: white;"></v-divider>

            <div class="mb-4">
              <p class="text-caption mb-1" style="opacity: 0.9;">Tarifa por hora</p>
              <p class="text-h6">{{ formatCurrency(tarifaInfo.por_hora) }}</p>
            </div>

            <div class="mb-4">
              <p class="text-caption mb-1" style="opacity: 0.9;">Tiempo transcurrido</p>
              <p class="text-h6">{{ tiempoInfo?.texto || '-' }}</p>
            </div>

            <v-divider class="my-4" style="opacity: 0.3; border-color: white;"></v-divider>

            <div class="mb-6">
              <p class="text-caption mb-2" style="opacity: 0.9;">Total a Pagar</p>
              <p class="text-h3 font-weight-bold">{{ formatCurrency(tarifaInfo.valor_total) }}</p>
            </div>

            <!-- Botón de Confirmar Pago -->
            <v-btn
              block
              size="x-large"
              color="white"
              variant="flat"
              rounded="lg"
              @click="confirmarPago"
              :loading="procesando"
            >
              <v-icon start>mdi-check-circle</v-icon>
              Confirmar Pago y Salida
            </v-btn>

            <p class="text-caption text-center mt-3" style="opacity: 0.8;">
              Se registrará la salida del vehículo
            </p>
          </div>
        </v-card>

        <!-- Card de Ayuda -->
        <v-card v-else elevation="2" rounded="xl" class="pa-6">
          <div class="text-center py-8">
            <v-icon size="64" color="grey-lighten-1">mdi-car-search</v-icon>
            <h4 class="text-h6 font-weight-bold mt-4 mb-2">Busca un vehículo</h4>
            <p class="text-body-2 text-grey-darken-1">
              Ingresa la placa del vehículo para calcular el valor a pagar
            </p>
          </div>
        </v-card>

      </v-col>

    </v-row>

    <!-- Dialog de Confirmación de Salida -->
    <v-dialog v-model="dialogExito" max-width="600" persistent>
      <v-card rounded="xl">
        <v-card-text class="pa-8 text-center">
          <v-icon color="success" size="64" class="mb-4">mdi-check-circle</v-icon>
          <h2 class="text-h5 font-weight-bold mb-4">¡Salida Registrada!</h2>
          
          <v-alert type="success" variant="tonal" class="mb-4 text-left">
            <p class="mb-2"><strong>Ticket:</strong> {{ ticketSalida?.ticket_numero }}</p>
            <p class="mb-2"><strong>Placa:</strong> {{ ticketSalida?.placa }}</p>
            <p class="mb-2"><strong>Tiempo total:</strong> {{ ticketSalida?.tiempo_total }}</p>
            <p class="mb-0"><strong>Total pagado:</strong> {{ formatCurrency(ticketSalida?.valor_pagado || 0) }}</p>
          </v-alert>

          <p class="text-body-2 text-grey-darken-1 mb-4">
            El vehículo ha salido del parqueadero exitosamente
          </p>

          <v-btn
            color="primary"
            size="large"
            rounded="lg"
            @click="cerrarYNuevo"
            block
          >
            Registrar Nueva Salida
          </v-btn>

          <v-btn
            variant="text"
            color="grey"
            class="mt-2"
            @click="volverARegistros"
          >
            Ver Historial de Registros
          </v-btn>
        </v-card-text>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import { formatCurrency } from '@/utils/format'

const router = useRouter()
const toast = useToast()

const placa = ref('')
const buscando = ref(false)
const procesando = ref(false)
const mostrarCalculo = ref(false)
const dialogExito = ref(false)
const horaActual = ref(new Date().toLocaleString('es-CO'))

const vehiculoInfo = ref<any>(null)
const tiempoInfo = ref<any>(null)
const tarifaInfo = ref<any>(null)
const ticketSalida = ref<any>(null)

// Actualizar hora cada segundo
setInterval(() => {
  horaActual.value = new Date().toLocaleString('es-CO')
}, 1000)

async function buscarVehiculo() {
  if (!placa.value.trim()) {
    toast.warning('Ingresa una placa')
    return
  }

  buscando.value = true
  try {
    const { data } = await api.post('/api/registros/calcular-tarifa', {
      placa: placa.value.trim()
    })

    vehiculoInfo.value = data.registro
    tiempoInfo.value = data.tiempo
    tarifaInfo.value = data.tarifa
    mostrarCalculo.value = true
    
    toast.success('Vehículo encontrado')
  } catch (error: any) {
    const mensaje = error.response?.data?.message || 'No se encontró el vehículo'
    toast.error(mensaje)
  } finally {
    buscando.value = false
  }
}

async function confirmarPago() {
  procesando.value = true
  try {
    const { data } = await api.post('/api/registros/salida', {
      placa: placa.value.trim(),
      valor_pagado: tarifaInfo.value.valor_total
    })

    ticketSalida.value = data.ticket
    dialogExito.value = true

    try {
      await api.post(
        '/api/impresion/factura/' + data.ticket.ticket_numero + '/imprimir',
        { perfil: 'EPSON_TM_T20' }
      )
      toast.success('Salida registrada e impresion enviada automaticamente')
    } catch {
      toast.warning('Salida registrada, pero no se pudo imprimir automaticamente')
    }
  } catch (error: any) {
    const mensaje = error.response?.data?.message || 'Error al registrar la salida'
    toast.error(mensaje)
  } finally {
    procesando.value = false
  }
}

function reiniciar() {
  placa.value = ''
  mostrarCalculo.value = false
  vehiculoInfo.value = null
  tiempoInfo.value = null
  tarifaInfo.value = null
}

function cerrarYNuevo() {
  dialogExito.value = false
  ticketSalida.value = null
  reiniciar()
}

function volverARegistros() {
  router.push('/admin/registros')
}

function getTipoColor(tipo: string) {
  const colores: Record<string, string> = {
    'AUTO': 'primary',
    'MOTO': 'success'
  }
  return colores[tipo] || 'grey'
}

function formatDateTime(fecha: string) {
  if (!fecha) return '-'
  return new Date(fecha).toLocaleString('es-CO')
}
</script>

<style scoped>
.salida-container {
  max-width: 1400px;
  margin: 0 auto;
}

.info-item {
  padding: 8px 0;
}
</style>
