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
const registros = ref<any[]>([])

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
