<template>
  <v-dialog v-model="dialog" max-width="600" persistent>
    <template v-slot:activator="{ props }">
      <v-btn color="primary" v-bind="props">
        <v-icon start>mdi-account-plus</v-icon>
        Nuevo Usuario
      </v-btn>
    </template>

    <v-card>
      <v-card-title class="bg-primary text-white">
        <v-icon start>mdi-account-plus</v-icon>
        Nuevo Usuario
      </v-card-title>

      <v-card-text class="pt-6">
        <v-form ref="formRef">
          <v-text-field
            v-model="form.username"
            label="Usuario *"
            prepend-inner-icon="mdi-account"
            variant="outlined"
            density="compact"
            class="mb-3"
            :rules="[rules.required]"
          ></v-text-field>

          <v-text-field
            v-model="form.nombre"
            label="Nombre Completo *"
            prepend-inner-icon="mdi-card-account-details"
            variant="outlined"
            density="compact"
            class="mb-3"
            :rules="[rules.required]"
          ></v-text-field>

          <v-text-field
            v-model="form.email"
            label="Correo Electrónico"
            prepend-inner-icon="mdi-email"
            type="email"
            variant="outlined"
            density="compact"
            class="mb-3"
          ></v-text-field>

          <v-text-field
            v-model="form.password"
            label="Contraseña *"
            prepend-inner-icon="mdi-lock"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword"
            variant="outlined"
            density="compact"
            class="mb-3"
            :rules="[rules.required, rules.minLength]"
            hint="Mínimo 6 caracteres"
          ></v-text-field>

          <v-select
            v-model="form.rol"
            label="Rol *"
            :items="roles"
            prepend-inner-icon="mdi-shield-account"
            variant="outlined"
            density="compact"
            class="mb-3"
            :rules="[rules.required]"
          ></v-select>

          <v-switch
            v-model="form.activo"
            label="Usuario Activo"
            color="success"
          ></v-switch>
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-6">
        <v-spacer></v-spacer>
        <v-btn @click="closeDialog">Cancelar</v-btn>
        <v-btn color="primary" @click="handleSubmit" :loading="loading">
          <v-icon start>mdi-content-save</v-icon>
          Crear Usuario
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'

const emit = defineEmits(['success'])
const toast = useToast()

const dialog = ref(false)
const formRef = ref<any>(null)
const loading = ref(false)
const showPassword = ref(false)

const form = ref({
  username: '',
  nombre: '',
  email: '',
  password: '',
  rol: 'OPERARIO',
  activo: true
})

const roles = [
  { title: 'Administrador', value: 'ADMIN' },
  { title: 'Operario', value: 'OPERARIO' }
]

const rules = {
  required: (v: any) => !!v || 'Campo requerido',
  minLength: (v: string) => !v || v.length >= 6 || 'Mínimo 6 caracteres'
}

async function handleSubmit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    await api.post('/api/usuarios', form.value)
    toast.success('Usuario creado correctamente')
    emit('success')
    closeDialog()
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Error al crear usuario')
  } finally {
    loading.value = false
  }
}

function closeDialog() {
  dialog.value = false
  form.value = {
    username: '',
    nombre: '',
    email: '',
    password: '',
    rol: 'OPERARIO',
    activo: true
  }
  formRef.value?.reset()
}
</script>
