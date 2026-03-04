<template>
  <v-container fluid class="fill-height pa-0" style="background: linear-gradient(135deg, #124191 0%, #0a2849 100%);">
    <v-row no-gutters class="fill-height align-center justify-center">
      <v-col cols="12" sm="10" md="8" lg="6" xl="5">
        <v-card class="overflow-hidden" rounded="xl" elevation="24">
          <v-row no-gutters style="min-height: 600px;">
            
            <!-- COLUMNA IZQUIERDA: Imagen -->
            <v-col cols="12" md="6" class="pa-0 d-none d-md-block" style="position: relative;">
              <v-img
                src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800"
                cover
                class="h-100"
              >
                <div class="overlay-gradient"></div>
                <div class="image-content">
                  <div class="text-h3 font-weight-bold text-white mb-4">
                    Sistema de<br>Parqueadero<br>Inteligente
                  </div>
                  <div class="text-h6 text-white" style="opacity: 0.9;">
                    Automatización y control total
                  </div>
                </div>
              </v-img>
            </v-col>

            <!-- COLUMNA DERECHA: Formulario -->
            <v-col cols="12" md="6" class="d-flex align-center justify-center pa-8">
              <div class="w-100" style="max-width: 400px;">
                
                <!-- Logo y Título -->
                <div class="text-center mb-8">
                  <div class="logo-title mb-4">
                    <span class="text-h3 font-weight-bold" style="color:#124191">Monte</span>
                    <span class="text-h3 font-weight-bold" style="color:#ff0000">soft</span>
                  </div>
                  <h2 class="text-h4 font-weight-bold mb-2" style="color:#124191">Bienvenido</h2>
                  <p class="text-body-1 text-medium-emphasis">
                    Ingresa tus credenciales para continuar
                  </p>
                </div>

                <!-- Formulario -->
                <v-form ref="formRef" @submit.prevent="handleLogin">
                  
                  <!-- Campo Usuario -->
                  <v-text-field
                    v-model="form.username"
                    label="Usuario o Email"
                    prepend-inner-icon="mdi-account"
                    variant="outlined"
                    density="comfortable"
                    class="mb-4"
                    :error-messages="errors.username"
                    color="#124191"
                  ></v-text-field>

                  <!-- Campo Contraseña -->
                  <v-text-field
                    v-model="form.password"
                    label="Contraseña"
                    prepend-inner-icon="mdi-lock"
                    :type="showPassword ? 'text' : 'password'"
                    :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                    @click:append-inner="showPassword = !showPassword"
                    variant="outlined"
                    density="comfortable"
                    class="mb-2"
                    :error-messages="errors.password"
                    color="#124191"
                    @keyup.enter="handleLogin"
                  ></v-text-field>

                  <!-- Link Olvidar Contraseña -->
                  <div class="d-flex justify-space-between mb-6">
                    <a href="#" style="color: #124191;" class="text-decoration-none text-body-2">
                      ¿Olvidaste tu contraseña?
                    </a>
                    <a
                      href="#"
                      style="color: #124191;"
                      class="text-decoration-none text-body-2"
                      @click.prevent="$router.push('/registro-cliente')"
                    >
                      Registrarse
                    </a>
                  </div>

                  <!-- Botón Entrar -->
                  <v-btn
                    type="submit"
                    block
                    size="large"
                    color="#095280"
                    variant="flat"
                    rounded="lg"
                    class="mb-3 text-white"
                    :loading="loading"
                  >
                    <v-icon start>mdi-login</v-icon>
                    Entrar
                  </v-btn>

                  <!-- Botón Volver al Home -->
                  <v-btn
                    block
                    size="large"
                    variant="outlined"
                    color="#124191"
                    rounded="lg"
                    @click="$router.push('/')"
                  >
                    <v-icon start>mdi-arrow-left</v-icon>
                    Volver al Inicio
                  </v-btn>

                </v-form>

              </div>
            </v-col>

          </v-row>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const formRef = ref<any>(null)
const showPassword = ref(false)
const loading = ref(false)

const form = ref({
  username: '',
  password: ''
})

const errors = ref({
  username: '',
  password: ''
})

async function handleLogin() {
  errors.value = { username: '', password: '' }
  
  if (!form.value.username) {
    errors.value.username = 'El usuario es requerido'
    return
  }
  if (!form.value.password) {
    errors.value.password = 'La contraseña es requerida'
    return
  }

  loading.value = true
  try {
    await authStore.login(form.value)
    toast.success('¡Bienvenido al sistema!')
    router.push(authStore.user?.rol === 'CLIENTE' ? '/cliente' : '/admin')
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Credenciales inválidas')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.overlay-gradient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(18, 65, 145, 0.95) 0%, rgba(9, 82, 128, 0.85) 100%);
}

.image-content {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 1;
  padding: 2rem;
}
</style>

