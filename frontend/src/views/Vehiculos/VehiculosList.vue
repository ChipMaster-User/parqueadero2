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
            <v-select label="Tipo" :items="['AUTO', 'MOTO']" variant="outlined" density="compact" class="mb-3"></v-select>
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
    'MOTO': 'success'
  }
  return colors[tipo] || 'grey'
}
</script>
