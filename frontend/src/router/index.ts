import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const APP_NAME = 'Parqueadero El Seguro'
const DEFAULT_TITLE = `${APP_NAME} | Sistema de Parqueadero Inteligente`
const DEFAULT_DESCRIPTION =
  'Gestiona ingresos, salidas, tarifas, clientes y facturas de parqueadero en tiempo real.'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Public/HomePage.vue'),
      meta: {
        title: 'Inicio',
        description:
          'Sistema de parqueadero inteligente con control de vehículos, cobro automático e impresión de tickets.',
        robots: 'index,follow',
      },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Auth/LoginView.vue'),
      meta: {
        title: 'Iniciar Sesión',
        description: 'Acceso seguro para administración, operarios y clientes del parqueadero.',
        robots: 'noindex,nofollow',
      },
    },
    {
      path: '/registro-cliente',
      name: 'registro-cliente',
      component: () => import('@/views/Cliente/ClienteRegistro.vue'),
      meta: {
        title: 'Registro de Cliente',
        description: 'Regístrate como cliente del parqueadero y vincula tu vehículo en minutos.',
        robots: 'index,follow',
      },
    },
    {
      path: '/admin',
      component: () => import('@/views/AdminLayout.vue'),
      meta: { requiresAuth: true, robots: 'noindex,nofollow' },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/Dashboard/DashboardView.vue'),
          meta: { title: 'Dashboard', robots: 'noindex,nofollow' },
        },
        {
          path: 'vehiculos',
          name: 'vehiculos',
          component: () => import('@/views/Vehiculos/VehiculosList.vue'),
          meta: { title: 'Gestión de Vehículos', robots: 'noindex,nofollow' },
        },
        {
          path: 'registros',
          name: 'registros',
          component: () => import('@/views/Registros/RegistrosActivos.vue'),
          meta: { title: 'Registros Activos', robots: 'noindex,nofollow' },
        },
        {
          path: 'registros/ingreso',
          name: 'ingreso',
          component: () => import('@/views/Registros/IngresarVehiculo.vue'),
          meta: { title: 'Registrar Ingreso', robots: 'noindex,nofollow' },
        },
        {
          path: 'clientes',
          name: 'clientes',
          component: () => import('@/views/Clientes/ClientesList.vue'),
          meta: { title: 'Gestión de Clientes', robots: 'noindex,nofollow' },
        },
        {
          path: 'usuarios',
          name: 'usuarios',
          component: () => import('@/views/Usuarios/UsuariosList.vue'),
          meta: { requiresAdmin: true, title: 'Gestión de Usuarios', robots: 'noindex,nofollow' }
        },
        {
          path: 'caja',
          name: 'caja',
          component: () => import('@/views/Caja/TurnoActual.vue'),
          meta: { title: 'Control de Caja', robots: 'noindex,nofollow' },
        },
        {
          path: 'reportes',
          name: 'reportes',
          component: () => import('@/views/Reportes/ReportesView.vue'),
          meta: { title: 'Reportes', robots: 'noindex,nofollow' },
        },
        {
          path: 'impresion',
          name: 'impresion',
          component: () => import('@/views/Impresion/ImpresionFacturaView.vue'),
          meta: { title: 'Impresión de Facturas', robots: 'noindex,nofollow' },
        },
        {
          path: 'configuracion',
          name: 'configuracion',
          component: () => import('@/views/Configuracion/ConfiguracionView.vue'),
          meta: { requiresAdmin: true, title: 'Configuración', robots: 'noindex,nofollow' }  // Solo administradores
       }
      ]
    },
    {
      path: '/cliente',
      name: 'cliente',
      component: () => import('@/views/Cliente/ClienteConsulta.vue'),
      meta: {
        requiresAuth: true,
        requiresCliente: true,
        title: 'Consulta de Cliente',
        robots: 'noindex,nofollow',
      },
    }
  ]
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresAdmin && authStore.user?.rol !== 'ADMIN') {
    next('/admin')
  } else if (to.meta.requiresCliente && authStore.user?.rol !== 'CLIENTE') {
    next('/admin')
  } else if (to.path.startsWith('/admin') && authStore.user?.rol === 'CLIENTE') {
    next('/cliente')
  } else if (to.path === '/login' && authStore.isAuthenticated) {
    next(authStore.user?.rol === 'CLIENTE' ? '/cliente' : '/admin')
  } else {
    next()
  }
})

router.afterEach((to) => {
  if (typeof document === 'undefined') return

  const routeTitle = typeof to.meta.title === 'string' ? to.meta.title : ''
  const routeDescription =
    typeof to.meta.description === 'string' && to.meta.description.trim()
      ? to.meta.description
      : DEFAULT_DESCRIPTION

  const requiresAuth = to.matched.some((record) => Boolean(record.meta.requiresAuth))
  const robots =
    typeof to.meta.robots === 'string'
      ? to.meta.robots
      : requiresAuth
        ? 'noindex,nofollow'
        : 'index,follow'

  const finalTitle = routeTitle ? `${routeTitle} | ${APP_NAME}` : DEFAULT_TITLE
  const canonicalUrl = setCanonical(to.path)

  document.title = finalTitle
  setMetaTag('description', routeDescription)
  setMetaTag('robots', robots)

  setMetaTag('og:title', finalTitle, 'property')
  setMetaTag('og:description', routeDescription, 'property')
  setMetaTag('og:url', canonicalUrl, 'property')
  setMetaTag('twitter:title', finalTitle)
  setMetaTag('twitter:description', routeDescription)
})

function setMetaTag(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let tag = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonical(path: string) {
  const cleanPath = path || '/'
  const href = new URL(cleanPath, window.location.origin).toString()
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null

  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }

  link.setAttribute('href', href)
  return href
}

export default router
