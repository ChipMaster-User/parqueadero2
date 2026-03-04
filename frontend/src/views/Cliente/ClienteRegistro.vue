<template>
  <v-container class="py-8" style="max-width: 940px;">
    <v-card class="pa-6 registro-card" rounded="lg">
      <h1 class="text-h4 font-weight-bold mb-2">Registro de Cliente</h1>
      <p class="text-body-2 text-grey-darken-1 mb-6">
        Crea tu cuenta y registra tu vehiculo.
      </p>

      <v-form ref="formRef" @submit.prevent="handleSubmit">
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.nombre" :rules="requiredRules" label="Nombre completo" variant="outlined" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.identificacion" :rules="requiredRules" label="Identificacion" variant="outlined" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.telefono" :rules="requiredRules" label="Telefono" variant="outlined" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.email" label="Email" type="email" variant="outlined" />
          </v-col>
          <v-col cols="12">
            <v-textarea v-model="form.direccion" label="Direccion" variant="outlined" rows="2" />
          </v-col>
          <v-col cols="12" md="6">
            <v-select
              v-model="form.tipo_cliente"
              label="Tipo de cliente"
              :items="tiposCliente"
              variant="outlined"
            />
          </v-col>
        </v-row>

        <v-divider class="my-6"></v-divider>

        <h2 class="text-h6 font-weight-bold mb-4">Cuenta de acceso</h2>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.usuario" :rules="requiredRules" label="Usuario" variant="outlined" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="form.password"
              :rules="passwordRules"
              label="Contrasena"
              type="password"
              variant="outlined"
            />
          </v-col>
        </v-row>

        <v-divider class="my-6"></v-divider>

        <h2 class="text-h6 font-weight-bold mb-4">Vehiculo</h2>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.placa" :rules="requiredRules" label="Placa" variant="outlined" />
          </v-col>
          <v-col cols="12" md="6">
            <v-select
              v-model="form.tipo_vehiculo"
              label="Tipo de vehiculo"
              :items="tiposVehiculo"
              variant="outlined"
            />
          </v-col>
        </v-row>

        <div class="d-flex ga-3 mt-6 flex-wrap">
          <v-btn color="primary" size="large" type="submit" :loading="loading">
            Registrarse
          </v-btn>
          <v-btn variant="outlined" size="large" @click="$router.push('/login')">
            Volver
          </v-btn>
        </div>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { clientesService } from '@/services/clientes.service'

const router = useRouter()
const toast = useToast()

const loading = ref(false)
const formRef = ref<any>(null)

const requiredRules = [(v: string) => !!v || 'Campo requerido']
const passwordRules = [
  (v: string) => !!v || 'Campo requerido',
  (v: string) => (v?.length || 0) >= 6 || 'Minimo 6 caracteres'
]

const form = ref({
  nombre: '',
  identificacion: '',
  telefono: '',
  email: '',
  direccion: '',
  tipo_cliente: 'OCASIONAL',
  usuario: '',
  password: '',
  placa: '',
  tipo_vehiculo: 'MOTO'
})

const tiposCliente = ['MENSUAL', 'QUINCENAL', 'OCASIONAL']
const tiposVehiculo = ['AUTO', 'MOTO']

async function handleSubmit() {
  const validation = await formRef.value?.validate()
  if (validation && validation.valid === false) return

  loading.value = true
  try {
    const payload = {
      ...form.value,
      placa: form.value.placa.trim().toUpperCase(),
      usuario: form.value.usuario.trim()
    }
    await clientesService.register(payload)
    toast.success('Registro creado correctamente. Ya puedes iniciar sesion.')
    router.push('/login')
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Error al registrar')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.registro-card {
  border: 1px solid #e5e7eb;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  animation: fadeIn 320ms ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
