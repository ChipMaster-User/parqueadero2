# 🚗 Sistema de Parqueadero - Frontend

Frontend profesional para sistema de parqueadero inteligente desarrollado con **Vue 3 + Vuetify 3 + TypeScript + Pinia**.

## 🎨 Diseño

Basado en la identidad visual de **Montesoft** con:
- Paleta: Navy blue (#1e3a8a), Rojo (#dc2626), Cyan (#0ea5e9)
- Landing page pública corporativa
- Login modal elegante
- Dashboard administrativo completo
- Diseño 100% responsive

## 📦 Instalación

```bash
npm install
npm run dev
```

El frontend correrá en `http://localhost:5173`
El backend debe estar en `http://localhost:3000`

## 📂 Estructura del Proyecto

```
src/
├── assets/          # Imágenes, estilos globales
├── components/      # Componentes reutilizables
│   ├── common/      # Botones, inputs, cards
│   ├── layout/      # Navbar, sidebar, footer
│   └── dashboard/   # Widgets de estadísticas
├── views/           # Vistas principales
│   ├── Public/      # Landing page
│   ├── Auth/        # Login
│   ├── Dashboard/   # Panel admin
│   ├── Vehiculos/   # Gestión vehículos
│   ├── Registros/   # Ingresos/salidas
│   ├── Clientes/    # Gestión clientes
│   ├── Usuarios/    # Gestión usuarios
│   ├── Caja/        # Caja y turnos
│   └── Reportes/    # Reportes
├── router/          # Vue Router
├── stores/          # Pinia stores
├── services/        # Servicios API
├── utils/           # Utilidades
├── types/           # TypeScript types
└── plugins/         # Vuetify config
```

## 🔑 Credenciales de Prueba

- **Admin**: `admin` / `admin123`
- **Operario**: `operario1` / `operario123`

## 🚀 Características

✅ Sistema de autenticación JWT
✅ Protección de rutas por rol
✅ Dashboard con estadísticas en tiempo real
✅ Gestión completa de vehículos
✅ Registro de ingresos/salidas
✅ Control de caja con turnos
✅ Reportes y estadísticas
✅ Diseño responsive (móvil, tablet, desktop)
✅ Notificaciones toast
✅ Validación de formularios
✅ Manejo de errores
✅ Estados de carga
✅ Dark mode (opcional)

## 📱 Pantallas

1. **Landing Page** - Hero, servicios, contacto
2. **Login** - Autenticación con split-screen
3. **Dashboard** - Estadísticas y accesos rápidos
4. **Vehículos** - CRUD de vehículos
5. **Registros** - Ingresos/salidas en tiempo real
6. **Clientes** - Gestión de clientes y suscripciones
7. **Usuarios** - Admin de usuarios (solo ADMIN)
8. **Caja** - Control de turnos y transacciones
9. **Reportes** - Estadísticas y exportación

## 🛠️ Tecnologías

- **Vue 3** - Framework progresivo
- **Vuetify 3** - Framework UI Material Design
- **TypeScript** - Tipado estático
- **Pinia** - State management
- **Vue Router** - Enrutamiento
- **Axios** - Cliente HTTP
- **Chart.js** - Gráficos
- **date-fns** - Manejo de fechas
- **Vue Toastification** - Notificaciones

## 📝 Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción
npm run preview  # Preview del build
```

## 🌐 Variables de Entorno

Crear archivo `.env` en la raíz:

```env
VITE_API_URL=http://localhost:3000
```

## 👨‍💻 Autor

**Montesoft** - Soluciones tecnológicas integrales
