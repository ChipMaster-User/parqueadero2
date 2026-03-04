<template>
  <div class="configuracion-container pa-6">
    
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold mb-2">Configuración del Sistema</h1>
      <p class="text-body-1 text-grey-darken-1">
        Personaliza la información de tu parqueadero
      </p>
    </div>

    <!-- Loading state -->
    <v-progress-linear v-if="loading" indeterminate color="primary"></v-progress-linear>

    <v-row v-else>
      
      <!-- Columna Izquierda - Logo -->
      <v-col cols="12" md="4">
        <v-card elevation="2" rounded="xl" class="pa-6">
          <h3 class="text-h6 font-weight-bold mb-4">Logo del Parqueadero</h3>
          
          <!-- Vista previa del logo -->
          <div class="logo-preview mb-4">
            <v-img
              v-if="previewLogo || form.logo"
              :src="previewLogo || form.logo || undefined"
              max-height="200"
              contain
              class="rounded-lg"
            ></v-img>
            <div v-else class="logo-placeholder">
              <v-icon size="64" color="grey-lighten-1">mdi-image-plus</v-icon>
              <p class="text-caption text-grey mt-2">Sin logo</p>
            </div>
          </div>

          <!-- Input de archivo -->
          <v-file-input
            v-model="logoFile"
            label="Seleccionar logo"
            prepend-icon="mdi-camera"
            accept="image/png, image/jpeg, image/jpg"
            variant="outlined"
            density="compact"
            @change="handleLogoChange"
            @click:clear="clearLogo"
            class="mb-3"
          ></v-file-input>

          <v-alert type="info" density="compact" variant="tonal" class="mb-3">
            <p class="text-caption mb-0">
              Formatos: PNG, JPG, JPEG<br>
              Tamaño recomendado: 300x300px
            </p>
          </v-alert>

          <!-- Botones -->
          <v-btn
            v-if="previewLogo"
            block
            color="success"
            variant="flat"
            rounded="lg"
            @click="uploadLogo"
            :loading="uploadingLogo"
            class="mb-2"
          >
            <v-icon start>mdi-upload</v-icon>
            Guardar Logo
          </v-btn>

          <v-btn
            v-if="form.logo"
            block
            color="error"
            variant="outlined"
            rounded="lg"
            @click="confirmDeleteLogo"
          >
            <v-icon start>mdi-delete</v-icon>
            Eliminar Logo
          </v-btn>
        </v-card>
      </v-col>

      <!-- Columna Derecha - Formulario -->
      <v-col cols="12" md="8">
        <v-card elevation="2" rounded="xl" class="pa-6">
          <h3 class="text-h6 font-weight-bold mb-4">Información del Parqueadero</h3>

          <v-form ref="formRef">
            
            <!-- Nombre del Parqueadero -->
            <v-text-field
              v-model="form.nombre_parqueadero"
              label="Nombre del Parqueadero *"
              prepend-inner-icon="mdi-store"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required]"
              class="mb-4"
            ></v-text-field>

            <!-- NIT -->
            <v-text-field
              v-model="form.nit"
              label="NIT / RUC"
              prepend-inner-icon="mdi-card-account-details"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            ></v-text-field>

            <!-- Dirección -->
            <v-textarea
              v-model="form.direccion"
              label="Dirección"
              prepend-inner-icon="mdi-map-marker"
              variant="outlined"
              density="comfortable"
              rows="2"
              class="mb-4"
            ></v-textarea>

            <!-- Teléfono -->
            <v-text-field
              v-model="form.telefono"
              label="Teléfono"
              prepend-inner-icon="mdi-phone"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            ></v-text-field>

            <!-- Email -->
            <v-text-field
              v-model="form.email"
              label="Correo Electrónico"
              prepend-inner-icon="mdi-email"
              type="email"
              variant="outlined"
              density="comfortable"
              :rules="[rules.email]"
              class="mb-4"
            ></v-text-field>

            <!-- Moneda -->
            <v-select
              v-model="form.moneda"
              label="Moneda"
              :items="monedas"
              prepend-inner-icon="mdi-currency-usd"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            ></v-select>

            <!-- Mensaje para Ticket -->
            <v-textarea
              v-model="form.mensaje_ticket"
              label="Mensaje en Tickets (opcional)"
              prepend-inner-icon="mdi-message-text"
              variant="outlined"
              density="comfortable"
              rows="3"
              hint="Ej: ¡Gracias por su visita!"
              persistent-hint
              class="mb-4"
            ></v-textarea>

            <!-- Imprimir Logo en Ticket -->
            <v-switch
              v-model="form.imprimir_logo_ticket"
              label="Imprimir logo en tickets"
              color="primary"
              hide-details
              class="mb-6"
            ></v-switch>

            <!-- Botones de Acción -->
            <v-divider class="my-4"></v-divider>

            <div class="d-flex ga-3">
              <v-btn
                color="primary"
                variant="flat"
                size="large"
                rounded="lg"
                @click="guardarConfiguracion"
                :loading="saving"
              >
                <v-icon start>mdi-content-save</v-icon>
                Guardar Cambios
              </v-btn>

              <v-btn
                variant="outlined"
                size="large"
                rounded="lg"
                @click="resetForm"
              >
                <v-icon start>mdi-refresh</v-icon>
                Cancelar
              </v-btn>
            </div>

          </v-form>
        </v-card>
      </v-col>

    </v-row>

    <!-- Dialog de confirmación para eliminar logo -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-title class="text-h6">¿Eliminar logo?</v-card-title>
        <v-card-text>
          Esta acción no se puede deshacer. El logo será eliminado permanentemente.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" @click="deleteLogo" :loading="deletingLogo">Eliminar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useConfiguracionStore } from '@/stores/configuracion'
import { useToast } from 'vue-toastification'
import { storeToRefs } from 'pinia'

const configuracionStore = useConfiguracionStore()
const { configuracion, loading } = storeToRefs(configuracionStore)
const toast = useToast()

const formRef = ref<any>(null)
const logoFile = ref<File[]>([])
const previewLogo = ref<string | null>(null)
const uploadingLogo = ref(false)
const deletingLogo = ref(false)
const saving = ref(false)
const deleteDialog = ref(false)

const form = ref({
  nombre_parqueadero: '',
  logo: null as string | null,
  nit: '',
  direccion: '',
  telefono: '',
  email: '',
  moneda: 'COP',
  mensaje_ticket: '',
  imprimir_logo_ticket: true
})

function mapConfigToForm(cfg: any) {
  return {
    nombre_parqueadero: cfg?.nombre_parqueadero || '',
    logo: cfg?.logo || null,
    nit: cfg?.nit || '',
    direccion: cfg?.direccion || '',
    telefono: cfg?.telefono || '',
    email: cfg?.email || '',
    moneda: cfg?.moneda || 'COP',
    mensaje_ticket: cfg?.mensaje_ticket || '',
    imprimir_logo_ticket: cfg?.imprimir_logo_ticket ?? true
  }
}

const monedas = [
  { title: 'Peso Colombiano (COP)', value: 'COP' },
  { title: 'Dólar Americano (USD)', value: 'USD' },
  { title: 'Euro (EUR)', value: 'EUR' },
  { title: 'Peso Mexicano (MXN)', value: 'MXN' }
]

const rules = {
  required: (v: any) => !!v || 'Este campo es requerido',
  email: (v: string) => !v || /.+@.+\..+/.test(v) || 'Email no válido'
}

function handleLogoChange(event: Event) {
  const file = logoFile.value[0]
  if (!file) return

  // Validar tamaño (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    toast.error('El archivo es muy grande. Máximo 2MB.')
    logoFile.value = []
    return
  }

  // Crear preview
  const reader = new FileReader()
  reader.onload = (e) => {
    previewLogo.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

function clearLogo() {
  logoFile.value = []
  previewLogo.value = null
}

async function uploadLogo() {
  if (!previewLogo.value) return

  uploadingLogo.value = true
  try {
    await configuracionStore.updateLogo(previewLogo.value)
    toast.success('Logo actualizado correctamente')
    form.value.logo = previewLogo.value
    previewLogo.value = null
    logoFile.value = []
  } catch (error) {
    toast.error('Error al actualizar el logo')
  } finally {
    uploadingLogo.value = false
  }
}

function confirmDeleteLogo() {
  deleteDialog.value = true
}

async function deleteLogo() {
  deletingLogo.value = true
  try {
    await configuracionStore.deleteLogo()
    toast.success('Logo eliminado correctamente')
    form.value.logo = null
    deleteDialog.value = false
  } catch (error) {
    toast.error('Error al eliminar el logo')
  } finally {
    deletingLogo.value = false
  }
}

async function guardarConfiguracion() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  saving.value = true
  try {
    await configuracionStore.updateConfiguracion(form.value)
    toast.success('Configuración guardada correctamente')
  } catch (error) {
    toast.error('Error al guardar la configuración')
  } finally {
    saving.value = false
  }
}

function resetForm() {
  if (configuracion.value) {
    form.value = mapConfigToForm(configuracion.value)
  }
  previewLogo.value = null
  logoFile.value = []
}

onMounted(async () => {
  try {
    await configuracionStore.fetchConfiguracion()
    if (configuracion.value) {
      form.value = mapConfigToForm(configuracion.value)
    }
  } catch (error) {
    toast.error('Error al cargar la configuración')
  }
})
</script>

<style scoped>
.configuracion-container {
  max-width: 1400px;
  margin: 0 auto;
}

.logo-preview {
  border: 2px dashed #e0e0e0;
  border-radius: 12px;
  padding: 16px;
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-placeholder {
  text-align: center;
  padding: 32px;
}
</style>
