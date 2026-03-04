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
    // FIX: concatenación en lugar de template literal
    toast.success('Ingreso registrado. Ticket: ' + data.ticket_numero)
    router.push('/admin/registros')
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Error al registrar ingreso')
  } finally {
    loading.value = false
  }
}
</script>
