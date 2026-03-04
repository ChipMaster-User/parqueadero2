<template>
  <v-card>
    <v-card-title>Gestion de Clientes</v-card-title>
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="clientes"
        :loading="loading"
      ></v-data-table>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { clientesService } from '@/services/clientes.service'

const loading = ref(false)
const clientes = ref<any[]>([])

const headers = [
  { title: 'Nombre', key: 'nombre' },
  { title: 'Identificacion', key: 'identificacion' },
  { title: 'Tipo', key: 'tipo_cliente' },
  { title: 'Telefono', key: 'telefono' },
  { title: 'Email', key: 'email' },
  { title: 'Activo', key: 'activo' }
]

async function fetchClientes() {
  loading.value = true
  try {
    const { data } = await clientesService.getAll()
    clientes.value = data
  } finally {
    loading.value = false
  }
}

onMounted(fetchClientes)
</script>
