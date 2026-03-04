# 🚀 INSTALACIÓN RÁPIDA - Frontend Parqueadero

## ⏱️ Tiempo estimado: 5 minutos

### Paso 1: Extraer el proyecto
```bash
tar -xzf frontend-parqueadero.tar.gz
cd frontend-parqueadero
```

### Paso 2: Instalar dependencias
```bash
npm install
```

### Paso 3: Iniciar servidor de desarrollo
```bash
npm run dev
```

### Paso 4: Abrir en el navegador
```
http://localhost:5173
```

## ✅ VERIFICACIÓN

Si todo funciona correctamente, verás:
1. **Landing page** de Montesoft en `http://localhost:5173`
2. **Login** en `http://localhost:5173/login`
3. **Dashboard** en `http://localhost:5173/admin` (después de login)

## 🔑 CREDENCIALES DE PRUEBA

```
Usuario: admin
Contraseña: admin123
```

## ⚠️ IMPORTANTE

- El backend debe estar corriendo en `http://localhost:3000`
- Si el puerto 5173 está ocupado, Vite usará el siguiente disponible

## 🎨 PERSONALIZACIÓN RÁPIDA

### Cambiar colores principales:
Edita: `src/plugins/vuetify.ts`

### Cambiar logo:
Edita: `src/views/Public/HomePage.vue` y `src/views/AdminLayout.vue`

### Agregar nuevas rutas:
Edita: `src/router/index.ts`

## 📱 ESTRUCTURA DEL PROYECTO

```
src/
├── views/           → Vistas principales
│   ├── Public/      → Landing page
│   ├── Auth/        → Login
│   ├── Dashboard/   → Panel admin
│   ├── Vehiculos/   → Gestión vehículos
│   ├── Registros/   → Ingresos/salidas
│   └── ...
├── components/      → Componentes reutilizables
├── stores/          → Pinia stores (estado global)
├── services/        → Llamadas a API
├── router/          → Configuración de rutas
└── plugins/         → Vuetify config

```

## 🐛 SOLUCIÓN DE PROBLEMAS

### Error: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: "Port 5173 is already in use"
```bash
# Matar proceso en puerto 5173
lsof -ti:5173 | xargs kill -9
npm run dev
```

### Error: "Network Error" al hacer login
Verifica que el backend esté corriendo:
```bash
curl http://localhost:3000/health
```

## 📦 COMPILAR PARA PRODUCCIÓN

```bash
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`

## 🚀 DESPLEGAR

### Opción 1: Vercel
```bash
npm install -g vercel
vercel
```

### Opción 2: Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

### Opción 3: Servidor propio
```bash
npm run build
# Copiar contenido de dist/ al servidor web
```

---

**¿Necesitas ayuda?** Revisa el archivo `ENTREGA.md` para más detalles.
