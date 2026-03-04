# 🚀 GUÍA RÁPIDA DE INSTALACIÓN - 30 MINUTOS

Esta guía te llevará desde cero hasta tener el sistema funcionando en **30 minutos**.

---

## ✅ PRE-REQUISITOS (5 minutos)

### 1. Instalar Node.js

```bash
# Verificar si ya está instalado
node --version  # Debe ser v18 o superior
npm --version

# Si no está instalado, descargar de:
# https://nodejs.org/
```

### 2. Instalar PostgreSQL

```bash
# Windows: Descargar de https://www.postgresql.org/download/
# Mac: brew install postgresql
# Linux: sudo apt-get install postgresql

# Verificar instalación
psql --version
```

### 3. Instalar Git (opcional)

```bash
git --version

# Si no está instalado:
# https://git-scm.com/downloads
```

---

## 📦 FASE 1: CONFIGURAR EL BACKEND (10 minutos)

### Paso 1: Crear Proyecto Base

```bash
# Si ya tienes los archivos que adjuntaste, úsalos
# Si no, crear nuevo proyecto:
npm i -g @nestjs/cli
nest new backend
cd backend
```

### Paso 2: Instalar Dependencias Adicionales

```bash
# Base de datos
npm install @nestjs/typeorm typeorm pg

# Autenticación
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm install -D @types/bcrypt @types/passport-jwt

# Validación
npm install class-validator class-transformer

# Configuración
npm install @nestjs/config

# Excel (reportes)
npm install exceljs

# Documentación
npm install @nestjs/swagger swagger-ui-express
```

### Paso 3: Crear Base de Datos

```bash
# Abrir terminal de PostgreSQL
psql -U postgres

# En la consola de PostgreSQL:
CREATE DATABASE parqueadero_db;

# Verificar
\l

# Salir
\q
```

### Paso 4: Configurar Variables de Entorno

Crear archivo `.env` en la raíz del proyecto:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_DATABASE=parqueadero_db

JWT_SECRET=mi_clave_super_secreta_123456
JWT_EXPIRATION=24h

NODE_ENV=development
PORT=3000

ESPACIOS_TOTALES_AUTO=30
ESPACIOS_TOTALES_MOTO=20
```

### Paso 5: Crear Estructura de Carpetas

```bash
# Dentro de src/
mkdir -p modules/auth
mkdir -p modules/usuarios
mkdir -p modules/vehiculos
mkdir -p modules/clientes
mkdir -p modules/parqueadero
mkdir -p modules/caja
mkdir -p modules/reportes
mkdir -p modules/configuracion
mkdir -p common/decorators
mkdir -p common/guards
mkdir -p config
mkdir -p database/seeds
```

---

## 📝 FASE 2: COPIAR CÓDIGO (5 minutos)

Basándote en los documentos que te he proporcionado, debes crear estos archivos:

### Archivos Principales (copiar de los documentos):

```
src/
├── main.ts                          [Ver documento 04]
├── app.module.ts                    [Ver documento 04]
├── app.controller.ts                [Ver documento 04]
├── app.service.ts                   [Ver documento 04]
│
├── modules/
│   ├── usuarios/entities/
│   │   └── usuario.entity.ts        [Ver documento 01]
│   │
│   ├── auth/
│   │   ├── auth.module.ts           [Ver documento 02]
│   │   ├── auth.service.ts          [Ver documento 02]
│   │   ├── auth.controller.ts       [Ver documento 02]
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts      [Ver documento 02]
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts    [Ver documento 02]
│   │   │   └── roles.guard.ts       [Ver documento 02]
│   │   ├── decorators/
│   │   │   ├── roles.decorator.ts   [Ver documento 02]
│   │   │   └── current-user.decorator.ts [Ver documento 02]
│   │   └── dto/
│   │       ├── login.dto.ts         [Ver documento 02]
│   │       └── cambiar-password.dto.ts [Ver documento 02]
│   │
│   └── vehiculos/
│       ├── vehiculos.module.ts      [Ver documento 03]
│       ├── vehiculos.service.ts     [Ver documento 03]
│       ├── vehiculos.controller.ts  [Ver documento 03]
│       ├── registros.service.ts     [Ver documento 03]
│       ├── registros.controller.ts  [Ver documento 03]
│       ├── entities/
│       │   ├── vehiculo.entity.ts   [Ver documento 01]
│       │   └── registro-vehiculo.entity.ts [Ver documento 01]
│       └── dto/
│           ├── create-vehiculo.dto.ts [Ver documento 03]
│           ├── registrar-ingreso.dto.ts [Ver documento 03]
│           └── registrar-salida.dto.ts [Ver documento 03]
│
└── database/seeds/
    ├── 01-create-admin.seed.ts      [Ver documento 04]
    ├── 02-create-puestos.seed.ts    [Ver documento 04]
    ├── 03-create-tarifas.seed.ts    [Ver documento 04]
    └── run-all-seeds.ts             [Ver documento 04]
```

**IMPORTANTE:** No necesitas copiar TODOS los archivos ahora. Empieza con lo básico:
1. Entidades principales (Usuario, Vehiculo, Registro)
2. Módulo de autenticación completo
3. Módulo de vehículos básico
4. Scripts de inicialización

---

## 🌱 FASE 3: INICIALIZAR BASE DE DATOS (5 minutos)

### Agregar scripts al package.json:

```json
{
  "scripts": {
    ...
    "seed": "ts-node src/database/seeds/run-all-seeds.ts",
    "seed:admin": "ts-node src/database/seeds/01-create-admin.seed.ts"
  }
}
```

### Ejecutar seeds:

```bash
# Instalar ts-node si no lo tienes
npm install -D ts-node

# Ejecutar todos los seeds
npm run seed

# O ejecutar solo el admin
npm run seed:admin
```

**Resultado esperado:**
```
✅ Usuario admin creado exitosamente!

╔══════════════════════════════════════╗
║   CREDENCIALES DE ADMINISTRADOR      ║
╠══════════════════════════════════════╣
║ Username: admin                      ║
║ Password: admin123                   ║
╚══════════════════════════════════════╝
```

---

## 🚀 FASE 4: INICIAR EL SERVIDOR (2 minutos)

```bash
# Iniciar en modo desarrollo
npm run start:dev

# Deberías ver:
🚀 Servidor corriendo en: http://localhost:3000
📚 Documentación API: http://localhost:3000/api/docs
🗄️  Base de datos: parqueadero_db@localhost
```

---

## ✅ FASE 5: PROBAR QUE TODO FUNCIONA (3 minutos)

### 1. Verificar que el servidor está corriendo

Abrir en el navegador:
```
http://localhost:3000
```

Deberías ver un JSON con información de la API.

### 2. Ver la documentación Swagger

Abrir:
```
http://localhost:3000/api/docs
```

Verás una interfaz interactiva con todos los endpoints.

### 3. Probar el Login

**Opción A: Usar Swagger**
1. Ir a http://localhost:3000/api/docs
2. Buscar `POST /api/auth/login`
3. Click en "Try it out"
4. Ingresar:
   ```json
   {
     "username": "admin",
     "password": "admin123"
   }
   ```
5. Click en "Execute"

**Opción B: Usar curl**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**Opción C: Usar Postman/Insomnia**
- URL: `POST http://localhost:3000/api/auth/login`
- Body (JSON):
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```

**Respuesta esperada:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "nombre": "Administrador del Sistema",
    "email": "admin@parqueadero.com",
    "rol": "ADMIN"
  }
}
```

### 4. Probar un Endpoint Protegido

Copiar el `access_token` de la respuesta anterior y usarlo:

```bash
curl -X GET http://localhost:3000/api/auth/perfil \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

---

## 🐛 SOLUCIÓN DE PROBLEMAS COMUNES

### Error: "Cannot connect to database"

**Solución:**
1. Verificar que PostgreSQL está corriendo
2. Verificar credenciales en `.env`
3. Verificar que la base de datos existe

```bash
# Reiniciar PostgreSQL
# Windows: Servicios → PostgreSQL → Reiniciar
# Mac: brew services restart postgresql
# Linux: sudo systemctl restart postgresql
```

### Error: "Port 3000 is already in use"

**Solución:**
1. Cambiar puerto en `.env`:
   ```env
   PORT=3001
   ```
2. O matar el proceso en el puerto 3000:
   ```bash
   # Windows
   netstat -ano | findstr :3000
   taskkill /PID [PID] /F
   
   # Mac/Linux
   lsof -ti:3000 | xargs kill
   ```

### Error: "Module not found"

**Solución:**
```bash
# Limpiar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Error en los seeds: "Cannot find module"

**Solución:**
```bash
# Asegurarse de que ts-node está instalado
npm install -D ts-node @types/node

# Verificar que el archivo existe
ls src/database/seeds/
```

---

## 📊 VERIFICACIÓN FINAL - CHECKLIST

Marcar cada item cuando esté listo:

- [ ] Node.js instalado (v18+)
- [ ] PostgreSQL instalado y corriendo
- [ ] Base de datos `parqueadero_db` creada
- [ ] Dependencias npm instaladas
- [ ] Archivo `.env` configurado
- [ ] Estructura de carpetas creada
- [ ] Archivos básicos copiados
- [ ] Seeds ejecutados exitosamente
- [ ] Servidor inicia sin errores
- [ ] http://localhost:3000 responde
- [ ] http://localhost:3000/api/docs muestra Swagger
- [ ] Login funciona con admin/admin123
- [ ] Se recibe un token JWT válido

---

## 🎯 PRÓXIMOS PASOS

Una vez que tengas el backend funcionando:

1. **Completar módulos faltantes** (siguiendo los documentos)
   - Módulo de Clientes
   - Módulo de Caja
   - Módulo de Reportes
   - Módulo de Configuración

2. **Desarrollar el Frontend** (Vue 3 + Vuetify)
   - Configurar Vite
   - Crear componentes
   - Conectar con la API

3. **Implementar funcionalidades avanzadas**
   - Integración con cámaras OCR
   - Generación de reportes Excel
   - Dashboard con estadísticas
   - Notificaciones en tiempo real

4. **Preparar para producción**
   - Migraciones de base de datos
   - Variables de entorno de producción
   - Docker y deployment

---

## 📚 RECURSOS DE AYUDA

Si tienes problemas:

1. **Revisar los documentos detallados**
   - 00-GUIA-MAESTRA-PARQUEADERO.md
   - 01-ENTIDADES-BASE-DE-DATOS.md
   - 02-MODULO-AUTENTICACION.md
   - 03-MODULO-VEHICULOS-REGISTROS.md
   - 04-CONFIGURACION-INICIAL-SCRIPTS.md

2. **Documentación oficial**
   - NestJS: https://docs.nestjs.com
   - TypeORM: https://typeorm.io
   - PostgreSQL: https://www.postgresql.org/docs/

3. **Comunidades**
   - NestJS Discord
   - Stack Overflow
   - GitHub Issues

---

## 🎉 ¡LISTO!

Si todos los checks están marcados, **¡felicidades!** 

Ya tienes el backend funcionando. Ahora puedes:
- Explorar la API en Swagger
- Crear nuevos endpoints
- Implementar los módulos restantes
- Comenzar con el frontend

**¿Tienes dudas?** Revisa los documentos detallados o las soluciones de problemas comunes arriba.

---

**Tiempo total estimado:** 30 minutos
**Dificultad:** ⭐⭐☆☆☆ (Básica-Intermedia)

¡Mucho éxito con tu proyecto de Parqueadero Inteligente! 🚗🎉
