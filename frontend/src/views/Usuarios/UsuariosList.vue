<template>
  <div>
    <v-card>
      <v-card-title class="d-flex justify-space-between align-center">
        <div>
          <v-icon>mdi-account-group</v-icon>
          Gestión de Usuarios
        </div>
        <usuario-form @success="fetchUsuarios" />
      </v-card-title>

      <v-card-text>
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          label="Buscar..."
          variant="outlined"
          density="compact"
          class="mb-4"
        ></v-text-field>

        <v-data-table
          :headers="headers"
          :items="usuarios"
          :loading="loading"
          :search="search"
        >
          <template v-slot:item.rol="{ item }">
            <v-chip :color="item.rol === 'ADMIN' ? 'error' : 'primary'" size="small">
              {{ item.rol }}
            </v-chip>
          </template>

          <template v-slot:item.activo="{ item }">
            <v-chip :color="item.activo ? 'success' : 'grey'" size="small">
              {{ item.activo ? 'Activo' : 'Inactivo' }}
            </v-chip>
          </template>

          <template v-slot:item.actions="{ item }">
            <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="deleteUsuario(item)"></v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import api from '@/services/api'
import UsuarioForm from './UsuarioForm.vue'

const toast = useToast()
const usuarios = ref<any[]>([])
const loading = ref(false)
const search = ref('')

const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Usuario', key: 'username' },
  { title: 'Nombre', key: 'nombre' },
  { title: 'Email', key: 'email' },
  { title: 'Rol', key: 'rol' },
  { title: 'Estado', key: 'activo' },
  { title: 'Acciones', key: 'actions', sortable: false }
]

async function fetchUsuarios() {
  loading.value = true
  try {
    const { data } = await api.get('/api/usuarios')
    usuarios.value = data
  } catch (error) {
    toast.error('Error al cargar usuarios')
  } finally {
    loading.value = false
  }
}

async function deleteUsuario(usuario: any) {
  if (!confirm('¿Eliminar usuario ' + usuario.nombre + '?')) return
  
  try {
    await api.delete('/api/usuarios/' + usuario.id)
    toast.success('Usuario eliminado')
    fetchUsuarios()
  } catch (error) {
    toast.error('Error al eliminar')
  }
}

onMounted(fetchUsuarios)
</script>
