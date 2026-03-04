<template>
  <div class="home-page">
    
    <!-- NAVBAR -->
    <v-app-bar elevation="2" color="#124191" dark height="70" app>
      <v-container class="d-flex align-center">
        
        <!-- Logo -->
        <v-app-bar-title class="logo-title">
          <span style="font-size: 26px; font-weight: 700;">Monte</span>
          <span style="color:#ff0000; font-size: 26px; font-weight: 700;">soft</span>
          <span class="text-caption ml-2 text-grey-lighten-2 d-none d-sm-inline">
            | Parqueadero Inteligente
          </span>
        </v-app-bar-title>

        <v-spacer></v-spacer>

        <!-- Menú Desktop -->
        <div class="d-none d-md-flex" style="gap: 8px;">
          <v-btn 
            variant="text" 
            class="menu-item" 
            @click="scrollTo('inicio')"
          >
            Inicio
          </v-btn>
          <v-btn 
            variant="text" 
            class="menu-item" 
            @click="scrollTo('servicios')"
          >
            Servicios
          </v-btn>
          <v-btn 
            variant="text" 
            class="menu-item" 
            @click="scrollTo('nosotros')"
          >
            Nosotros
          </v-btn>
          <v-btn 
            variant="text" 
            class="menu-item" 
            @click="scrollTo('contacto')"
          >
            Contacto
          </v-btn>
          <v-btn 
            variant="outlined"
            class="px-6"
            rounded="lg"
            @click="$router.push('/registro-cliente')"
          >
            Registro
          </v-btn>
          <v-btn 
            color="#ff0000" 
            variant="flat" 
            class="px-6" 
            rounded="lg"
            @click="$router.push('/login')"
          >
            Login
          </v-btn>
        </div>

        <!-- Botón hamburguesa móvil -->
        <v-app-bar-nav-icon class="d-md-none" @click="drawer = true"></v-app-bar-nav-icon>
        
      </v-container>
    </v-app-bar>

    <!-- DRAWER MÓVIL -->
    <v-navigation-drawer
      v-model="drawer"
      temporary
      location="right"
    >
      <div class="d-flex justify-end pa-2">
        <v-btn
          icon
          color="#ff0000"
          @click="drawer = false"
        >
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <v-list>
        <v-list-item @click="scrollTo('inicio')">Inicio</v-list-item>
        <v-list-item @click="scrollTo('servicios')">Servicios</v-list-item>
        <v-list-item @click="scrollTo('nosotros')">Nosotros</v-list-item>
        <v-list-item @click="scrollTo('contacto')">Contacto</v-list-item>
        <v-divider class="my-2"></v-divider>
        <v-list-item>
          <v-btn 
            variant="outlined"
            block
            @click="$router.push('/registro-cliente')"
          >
            Registro
          </v-btn>
        </v-list-item>
        <v-list-item>
          <v-btn 
            color="#ff0000" 
            block
            @click="$router.push('/login')"
          >
            Login
          </v-btn>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- HERO CARRUSEL -->
    <section id="inicio">
      <v-carousel
        height="520"
        show-arrows="hover"
        cycle
        interval="5000"
        hide-delimiter-background
      >
        <v-carousel-item
          v-for="(item, i) in carouselItems"
          :key="i"
          :src="item.src"
          cover
        >
          <div class="carousel-overlay">
            <v-container>
              <h1 class="carousel-title">{{ item.title }}</h1>
              <p class="carousel-subtitle">{{ item.subtitle }}</p>
              <v-btn 
                color="#ff0000" 
                size="x-large" 
                class="mt-6 px-8"
                rounded="lg"
                @click="$router.push('/login')"
              >
                Acceder al Sistema
                <v-icon end>mdi-arrow-right</v-icon>
              </v-btn>
            </v-container>
          </div>
        </v-carousel-item>
      </v-carousel>
    </section>

    <!-- SECCIÓN DE INNOVACIÓN -->
    <section class="py-16 bg-white">
      <v-container>
        <v-row align="center">
          <v-col cols="12" md="6" order="2" order-md="1">
            <v-chip color="orange-lighten-2" variant="flat" class="mb-4">
              <v-icon start>mdi-lightbulb</v-icon>
              Innovación Digital
            </v-chip>
            <h2 class="text-h3 font-weight-bold mb-4">
              Transformamos ideas en 
              <span style="color:#ff5722">soluciones digitales</span> 
              innovadoras
            </h2>
            <p class="text-body-1 text-grey-darken-1 mb-6">
              Creamos software personalizado que impulsa el crecimiento de tu negocio. 
              Nuestro equipo de expertos desarrolla soluciones tecnológicas adaptadas a tus necesidades específicas.
            </p>
            
            <!-- Checklist de beneficios -->
            <div class="mb-6">
              <div v-for="(feature, i) in features" :key="i" class="d-flex align-center mb-3">
                <v-icon color="blue" class="mr-3">mdi-check-circle</v-icon>
                <span class="text-body-1">{{ feature }}</span>
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="6" order="1" order-md="2">
            <v-img 
              src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=800" 
              class="rounded-lg elevation-8"
              cover
              height="400"
            ></v-img>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- SECCIÓN DE SERVICIOS -->
    <section id="servicios" class="py-16 bg-grey-lighten-4">
      <v-container>
        <div class="text-center mb-12">
          <v-chip color="#124191" variant="flat" dark class="mb-4">
            <v-icon start>mdi-star</v-icon>
            Nuestros Servicios
          </v-chip>
          <h2 class="text-h3 font-weight-bold mb-4">
            Sistema de Parqueadero Completo
          </h2>
          <p class="text-h6 text-grey-darken-1 mx-auto" style="max-width: 700px;">
            Gestiona tu parqueadero con tecnología de punta. Control total, automatización y seguridad.
          </p>
        </div>

        <v-row>
          <v-col 
            cols="12" 
            sm="6" 
            md="4" 
            v-for="(servicio, i) in servicios" 
            :key="i"
          >
            <v-card 
              class="pa-6 text-center h-100" 
              elevation="4"
              hover
              :style="{ borderTop: '4px solid ' + servicio.color }"
            >
              <v-avatar 
                :color="servicio.color" 
                size="80" 
                class="mb-4"
              >
                <v-icon size="40" color="white">{{ servicio.icon }}</v-icon>
              </v-avatar>
              
              <h3 class="text-h6 font-weight-bold mb-3">
                {{ servicio.title }}
              </h3>
              
              <p class="text-body-2 text-grey-darken-1">
                {{ servicio.description }}
              </p>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- SECCIÓN NOSOTROS -->
    <section id="nosotros" class="py-16 bg-white">
      <v-container>
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-img 
              src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800" 
              class="rounded-lg elevation-8"
              cover
              height="400"
            ></v-img>
          </v-col>

          <v-col cols="12" md="6">
            <v-chip color="#124191" variant="flat" dark class="mb-4">
              <v-icon start>mdi-brain</v-icon>
              Inteligencia Artificial
            </v-chip>
            <h2 class="text-h3 font-weight-bold mb-4">
              Desarrollo de software <span style="color:#0ea5e9">inteligente</span>
            </h2>
            <p class="text-body-1 text-grey-darken-1 mb-6">
              Transformamos desafíos tecnológicos en oportunidades de negocio con soluciones de software 
              creativas, eficientes y escalables.
            </p>

            <!-- Proceso -->
            <div>
              <div v-for="(paso, i) in proceso" :key="i" class="d-flex align-start mb-4">
                <v-avatar 
                  :color="paso.color" 
                  size="48" 
                  class="mr-4"
                >
                  <span class="text-h6 font-weight-bold text-white">{{ i + 1 }}</span>
                </v-avatar>
                <div>
                  <h4 class="text-h6 font-weight-bold mb-1">{{ paso.title }}</h4>
                  <p class="text-body-2 text-grey-darken-1">{{ paso.description }}</p>
                </div>
              </div>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- ESTADÍSTICAS -->
    <section class="py-12" style="background:#124191">
      <v-container>
        <v-row>
          <v-col cols="12" sm="4" class="text-center">
            <div class="text-h2 font-weight-bold mb-2" style="color:#ff0000">500+</div>
            <div class="text-h6 text-white">Proyectos</div>
          </v-col>
          <v-col cols="12" sm="4" class="text-center">
            <div class="text-h2 font-weight-bold mb-2" style="color:#ff0000">98%</div>
            <div class="text-h6 text-white">Satisfacción</div>
          </v-col>
          <v-col cols="12" sm="4" class="text-center">
            <div class="text-h2 font-weight-bold mb-2" style="color:#ff0000">50+</div>
            <div class="text-h6 text-white">Clientes</div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- SECCIÓN CONTACTO -->
    <section id="contacto" class="py-16 bg-grey-lighten-4">
      <v-container>
        <div class="text-center">
          <h2 class="text-h3 font-weight-bold mb-4">
            ¿Listo para Empezar?
          </h2>
          <p class="text-h6 text-grey-darken-1 mb-8 mx-auto" style="max-width: 600px;">
            Accede al sistema y comienza a gestionar tu parqueadero de manera profesional
          </p>
          <v-btn 
            color="#124191" 
            size="x-large" 
            class="px-12"
            rounded="lg"
            @click="$router.push('/login')"
          >
            <v-icon start>mdi-login</v-icon>
            Ingresar al Sistema
          </v-btn>
        </div>
      </v-container>
    </section>

    <!-- FOOTER -->
    <footer class="py-8" style="background:#124191">
      <v-container>
        <v-row>
          <v-col cols="12" md="4">
            <h3 class="text-h5 font-weight-bold text-white mb-3">
              Monte<span style="color:#ff0000">soft</span>
            </h3>
            <p class="text-body-2 text-grey-lighten-2">
              Soluciones tecnológicas innovadoras para tu negocio
            </p>
          </v-col>

          <v-col cols="12" md="4">
            <h4 class="text-h6 text-white mb-3">Enlaces</h4>
            <div class="d-flex flex-column gap-2">
              <a href="#inicio" class="text-grey-lighten-2 text-decoration-none hover-link">Inicio</a>
              <a href="#servicios" class="text-grey-lighten-2 text-decoration-none hover-link">Servicios</a>
              <a href="#nosotros" class="text-grey-lighten-2 text-decoration-none hover-link">Nosotros</a>
              <a href="#contacto" class="text-grey-lighten-2 text-decoration-none hover-link">Contacto</a>
            </div>
          </v-col>

          <v-col cols="12" md="4">
            <h4 class="text-h6 text-white mb-3">Contacto</h4>
            <p class="text-body-2 text-grey-lighten-2 mb-2">
              <v-icon size="small" class="mr-2">mdi-email</v-icon>
              info@montesoft.com
            </p>
            <p class="text-body-2 text-grey-lighten-2">
              <v-icon size="small" class="mr-2">mdi-phone</v-icon>
              +57 123 456 7890
            </p>
          </v-col>
        </v-row>

        <v-divider class="my-4" style="opacity: 0.2; background: white;"></v-divider>

        <div class="text-center text-grey-lighten-2 text-body-2">
          © 2026 Montesoft. Todos los derechos reservados.
        </div>
      </v-container>
    </footer>

  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const drawer = ref(false)

const carouselItems = [
  {
    src: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=1200',
    title: 'Bienvenido a tu sistema',
    subtitle: 'Automatización inteligente'
  },
  {
    src: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=1200',
    title: 'Control total del parqueadero',
    subtitle: 'Gestión rápida y confiable'
  },
  {
    src: 'https://images.unsplash.com/photo-1558346547-d0d12e44d31d?w=1200',
    title: 'Tecnología avanzada',
    subtitle: 'Monitoreo en tiempo real'
  },
  {
    src: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200',
    title: 'Diseñado para ti',
    subtitle: 'Fácil y seguro'
  }
]

const features = [
  'Desarrollo ágil y rápido',
  'Soporte técnico 24/7',
  'Tecnologías modernas',
  'Escalabilidad garantizada'
]

const servicios = [
  {
    icon: 'mdi-car',
    title: 'Gestión de Vehículos',
    description: 'Registro automático con reconocimiento de placas y control total.',
    color: '#124191'
  },
  {
    icon: 'mdi-cash-register',
    title: 'Control de Caja',
    description: 'Sistema completo de facturación y reportes en tiempo real.',
    color: '#ff0000'
  },
  {
    icon: 'mdi-chart-line',
    title: 'Reportes Inteligentes',
    description: 'Estadísticas detalladas y análisis para tu negocio.',
    color: '#0ea5e9'
  },
  {
    icon: 'mdi-account-group',
    title: 'Gestión de Clientes',
    description: 'Administra clientes frecuentes y suscripciones fácilmente.',
    color: '#10b981'
  },
  {
    icon: 'mdi-shield-check',
    title: 'Seguridad Total',
    description: 'Autenticación JWT y cifrado de datos garantizado.',
    color: '#124191'
  },
  {
    icon: 'mdi-ticket-confirmation',
    title: 'Tickets Digitales',
    description: 'Generación automática con código QR para mayor control.',
    color: '#ff0000'
  }
]

const proceso = [
  {
    title: 'Análisis',
    description: 'Estudiamos tus necesidades y definimos objetivos claros',
    color: '#0ea5e9'
  },
  {
    title: 'Desarrollo',
    description: 'Creamos soluciones robustas con las mejores prácticas',
    color: '#0ea5e9'
  },
  {
    title: 'Despliegue',
    description: 'Lanzamos tu proyecto con soporte continuo',
    color: '#0ea5e9'
  }
]

function scrollTo(section: string) {
  const element = document.getElementById(section)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
  drawer.value = false
}
</script>

<style scoped>
.menu-item {
  font-size: 14px;
  font-weight: 400;
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 100%);
  display: flex;
  align-items: center;
}

.carousel-title {
  font-size: 2.725rem;
  font-weight: 700;
  color: white;
  margin-bottom: 0.625rem;
  line-height: 1.2;
  text-shadow: 0 4px 10px rgba(0, 0, 0, 0.7);
}

.carousel-subtitle {
  font-size: 1.475rem;
  font-weight: 400;
  color: white;
  opacity: 0.95;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
}

.hover-link:hover {
  color: #ff0000 !important;
  transition: color 0.3s;
}

@media (max-width: 768px) {
  .carousel-title {
    font-size: 1.875rem;
  }

  .carousel-subtitle {
    font-size: 1.125rem;
  }
}
</style>
