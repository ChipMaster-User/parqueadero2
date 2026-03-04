# 🚗 GUÍA MAESTRA - SISTEMA DE PARQUEADERO INTELIGENTE

## 📚 ÍNDICE
1. [Introducción al Proyecto](#introducción)
2. [Conceptos Básicos para Principiantes](#conceptos-básicos)
3. [Arquitectura General del Sistema](#arquitectura)
4. [Tecnologías Utilizadas](#tecnologías)
5. [Estructura del Proyecto](#estructura)
6. [Base de Datos](#base-de-datos)
7. [Flujos del Sistema](#flujos)
8. [Módulos del Backend](#módulos-backend)
9. [Guía de Desarrollo Paso a Paso](#guía-desarrollo)
10. [Seguridad y Buenas Prácticas](#seguridad)

---

## 🎯 INTRODUCCIÓN AL PROYECTO

### ¿Qué vamos a construir?

Vamos a desarrollar un **sistema completo de gestión de parqueadero** que automatiza todo el proceso de entrada, salida y cobro de vehículos. Imagina que tienes un parqueadero y quieres:

- Que las cámaras reconozcan automáticamente las placas de los vehículos
- Registrar cuando un vehículo entra y sale
- Calcular automáticamente cuánto debe pagar el cliente
- Tener diferentes tipos de clientes (mensuales, quincenales, ocasionales)
- Controlar cuántos espacios hay disponibles
- Generar reportes de ingresos
- Que los operarios tengan turnos de caja

### Componentes del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    SISTEMA COMPLETO                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐      ┌──────────────┐      ┌───────────┐  │
│  │   FRONTEND   │◄────►│   BACKEND    │◄────►│  BASE DE  │  │
│  │   (Vue 3)    │      │  (NestJS)    │      │   DATOS   │  │
│  └──────────────┘      └──────────────┘      └───────────┘  │
│         ▲                      ▲                             │
│         │                      │                             │
│         └──────────┬───────────┘                             │
│                    │                                         │
│              ┌─────▼──────┐                                  │
│              │  CÁMARAS   │                                  │
│              │  (OCR)     │                                  │
│              └────────────┘                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📖 CONCEPTOS BÁSICOS PARA PRINCIPIANTES

Antes de comenzar, es importante entender algunos conceptos fundamentales:

### 1. ¿Qué es el Frontend?

**Definición simple:** Es lo que el usuario VE y con lo que INTERACTÚA.

**Ejemplo en nuestro sistema:**
- Las pantallas donde el operario registra vehículos
- Los botones que presiona
- Los formularios que llena
- Los reportes que visualiza

**Tecnología:** Vue 3 + Vuetify
- **Vue 3:** Framework (conjunto de herramientas) para crear interfaces visuales
- **Vuetify:** Librería de componentes bonitos pre-diseñados (botones, tablas, formularios)

### 2. ¿Qué es el Backend?

**Definición simple:** Es la "cocina" del sistema, donde se procesa toda la información.

**Ejemplo en nuestro sistema:**
- Cuando registras un vehículo, el backend:
  - Verifica que la placa sea válida
  - Busca si hay espacios disponibles
  - Guarda el registro en la base de datos
  - Calcula la hora de entrada
  - Genera un ticket

**Tecnología:** NestJS (Node.js)
- **Node.js:** Permite usar JavaScript en el servidor (como PHP o Python)
- **NestJS:** Framework que organiza el código del backend de manera profesional

### 3. ¿Qué es una Base de Datos?

**Definición simple:** Es como un archivo Excel gigante donde guardamos toda la información.

**Ejemplo en nuestro sistema:**
- Tabla de Vehículos: guarda todas las placas que han ingresado
- Tabla de Clientes: información de clientes mensuales
- Tabla de Registros: cada entrada y salida del parqueadero
- Tabla de Tarifas: precios por hora, día, etc.

**Tecnología:** PostgreSQL o MariaDB
- Son sistemas profesionales para guardar y organizar grandes cantidades de datos

### 4. ¿Qué es una API REST?

**Definición simple:** Es la forma en que el Frontend y el Backend se comunican.

**Ejemplo práctico:**

```
Frontend dice: "Quiero registrar este vehículo con placa ABC123"
    │
    │ (Envía petición HTTP)
    ▼
Backend responde: "Ok, lo registré. Aquí está el ticket número 001"
```

**Estructura de una petición:**
```
POST /api/vehiculos/registrar-ingreso
{
  "placa": "ABC123",
  "tipoVehiculo": "AUTO"
}
```

### 5. Conceptos de Programación Básicos

#### Variables
```javascript
// Una variable es como una caja donde guardas información
let placa = "ABC123";
let horaIngreso = "14:30";
```

#### Funciones
```javascript
// Una función es una acción que hace algo específico
function calcularTiempoEstacionado(horaIngreso, horaSalida) {
  // Calcula cuánto tiempo estuvo el vehículo
  return horaSalida - horaIngreso;
}
```

#### Clases
```javascript
// Una clase es como un molde para crear objetos
class Vehiculo {
  constructor(placa, tipo) {
    this.placa = placa;
    this.tipo = tipo;
  }
}
```

---

## 🏗️ ARQUITECTURA GENERAL DEL SISTEMA

### Arquitectura en Capas

Nuestro sistema está organizado en capas, como un pastel:

```
┌─────────────────────────────────────────┐
│         CAPA DE PRESENTACIÓN            │ ← Usuario ve esto
│         (Frontend - Vue 3)              │
├─────────────────────────────────────────┤
│         CAPA DE API                     │ ← Comunicación
│         (Controladores REST)            │
├─────────────────────────────────────────┤
│         CAPA DE LÓGICA DE NEGOCIO       │ ← Reglas del negocio
│         (Servicios)                     │
├─────────────────────────────────────────┤
│         CAPA DE ACCESO A DATOS          │ ← Habla con la BD
│         (Repositorios/TypeORM)          │
├─────────────────────────────────────────┤
│         CAPA DE PERSISTENCIA            │ ← Guarda todo
│         (Base de Datos PostgreSQL)      │
└─────────────────────────────────────────┘
```

### Patrón MVC (Modelo-Vista-Controlador)

```
┌──────────────────────────────────────────────────────────┐
│                                                           │
│  VISTA (Frontend)                                         │
│  ├─ Componentes Vue                                       │
│  └─ Formularios, Tablas, Botones                          │
│                    │                                      │
│                    ▼                                      │
│  CONTROLADOR (Backend)                                    │
│  ├─ Recibe peticiones HTTP                                │
│  ├─ Valida datos                                          │
│  └─ Llama a los Servicios                                 │
│                    │                                      │
│                    ▼                                      │
│  MODELO (Backend)                                         │
│  ├─ Lógica de negocio                                     │
│  ├─ Entidades de base de datos                            │
│  └─ Reglas y cálculos                                     │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## 💻 TECNOLOGÍAS UTILIZADAS

### Backend (NestJS)

#### 1. **NestJS Framework**
```typescript
// NestJS organiza el código en módulos
@Module({
  imports: [VehiculosModule, ClientesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**¿Por qué NestJS?**
- ✅ Estructura organizada y profesional
- ✅ TypeScript (código más seguro)
- ✅ Similar a Angular (fácil transición)
- ✅ Documentación excelente
- ✅ Escalable para proyectos grandes

#### 2. **TypeORM** (Manejo de Base de Datos)
```typescript
// Define cómo se ve una tabla en la base de datos
@Entity('vehiculos')
export class Vehiculo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  placa: string;

  @Column()
  tipo: string;
}
```

#### 3. **JWT** (Autenticación)
```typescript
// Tokens para identificar usuarios
{
  "userId": 1,
  "username": "operario1",
  "rol": "OPERARIO"
}
```

### Frontend (Vue 3)

#### 1. **Vue 3**
```vue
<template>
  <div>
    <h1>{{ titulo }}</h1>
    <button @click="registrarVehiculo">Registrar</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const titulo = ref('Sistema de Parqueadero')
</script>
```

#### 2. **Vuetify** (Componentes UI)
```vue
<v-btn color="primary" @click="guardar">
  Guardar
</v-btn>

<v-data-table
  :items="vehiculos"
  :headers="headers"
/>
```

#### 3. **Pinia** (Gestión de Estado)
```javascript
// Store para compartir datos entre componentes
export const useParqueaderoStore = defineStore('parqueadero', {
  state: () => ({
    espaciosDisponibles: 50,
    vehiculosActivos: []
  })
})
```

### Base de Datos

```sql
-- Ejemplo de tabla en PostgreSQL
CREATE TABLE vehiculos (
  id SERIAL PRIMARY KEY,
  placa VARCHAR(10) NOT NULL UNIQUE,
  tipo VARCHAR(20) NOT NULL,
  fecha_ingreso TIMESTAMP NOT NULL,
  fecha_salida TIMESTAMP,
  monto_total DECIMAL(10,2)
);
```

---

## 📁 ESTRUCTURA DEL PROYECTO

### Estructura del Backend (NestJS)

```
backend/
├── src/
│   ├── modules/                    # Módulos del sistema
│   │   ├── auth/                   # Autenticación y autorización
│   │   │   ├── auth.controller.ts  # Endpoints de login
│   │   │   ├── auth.service.ts     # Lógica de autenticación
│   │   │   ├── auth.module.ts      # Configuración del módulo
│   │   │   ├── guards/             # Protección de rutas
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   └── strategies/
│   │   │       └── jwt.strategy.ts
│   │   │
│   │   ├── usuarios/               # Gestión de usuarios
│   │   │   ├── usuarios.controller.ts
│   │   │   ├── usuarios.service.ts
│   │   │   ├── usuarios.module.ts
│   │   │   ├── entities/
│   │   │   │   └── usuario.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-usuario.dto.ts
│   │   │       └── update-usuario.dto.ts
│   │   │
│   │   ├── vehiculos/              # Gestión de vehículos
│   │   │   ├── vehiculos.controller.ts
│   │   │   ├── vehiculos.service.ts
│   │   │   ├── vehiculos.module.ts
│   │   │   ├── entities/
│   │   │   │   ├── vehiculo.entity.ts
│   │   │   │   └── registro-vehiculo.entity.ts
│   │   │   └── dto/
│   │   │       ├── registrar-ingreso.dto.ts
│   │   │       └── registrar-salida.dto.ts
│   │   │
│   │   ├── clientes/               # Gestión de clientes
│   │   │   ├── clientes.controller.ts
│   │   │   ├── clientes.service.ts
│   │   │   ├── clientes.module.ts
│   │   │   ├── entities/
│   │   │   │   ├── cliente.entity.ts
│   │   │   │   └── suscripcion.entity.ts
│   │   │   └── dto/
│   │   │
│   │   ├── parqueadero/            # Gestión del parqueadero
│   │   │   ├── parqueadero.controller.ts
│   │   │   ├── parqueadero.service.ts
│   │   │   ├── parqueadero.module.ts
│   │   │   ├── entities/
│   │   │   │   ├── puesto.entity.ts
│   │   │   │   └── tarifa.entity.ts
│   │   │   └── dto/
│   │   │
│   │   ├── caja/                   # Módulo de caja
│   │   │   ├── caja.controller.ts
│   │   │   ├── caja.service.ts
│   │   │   ├── caja.module.ts
│   │   │   ├── entities/
│   │   │   │   ├── turno.entity.ts
│   │   │   │   └── transaccion.entity.ts
│   │   │   └── dto/
│   │   │
│   │   ├── camaras/                # Módulo de cámaras OCR
│   │   │   ├── camaras.controller.ts
│   │   │   ├── camaras.service.ts
│   │   │   ├── camaras.module.ts
│   │   │   ├── entities/
│   │   │   │   └── camara.entity.ts
│   │   │   └── dto/
│   │   │
│   │   ├── reportes/               # Generación de reportes
│   │   │   ├── reportes.controller.ts
│   │   │   ├── reportes.service.ts
│   │   │   ├── reportes.module.ts
│   │   │   └── dto/
│   │   │
│   │   └── configuracion/          # Configuración del sistema
│   │       ├── configuracion.controller.ts
│   │       ├── configuracion.service.ts
│   │       ├── configuracion.module.ts
│   │       ├── entities/
│   │       │   └── configuracion.entity.ts
│   │       └── dto/
│   │
│   ├── common/                     # Código compartido
│   │   ├── decorators/             # Decoradores personalizados
│   │   │   └── roles.decorator.ts
│   │   ├── filters/                # Filtros de excepciones
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors/           # Interceptores
│   │   │   └── logging.interceptor.ts
│   │   ├── pipes/                  # Validación de datos
│   │   │   └── validation.pipe.ts
│   │   └── interfaces/             # Interfaces compartidas
│   │
│   ├── config/                     # Configuraciones
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── app.config.ts
│   │
│   ├── app.module.ts               # Módulo principal
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts                     # Punto de entrada
│
├── test/                           # Tests
├── dist/                           # Código compilado
├── node_modules/                   # Dependencias
├── .env                            # Variables de entorno
├── .env.example                    # Ejemplo de variables
├── package.json
├── tsconfig.json
└── README.md
```

### Estructura del Frontend (Vue 3)

```
frontend/
├── src/
│   ├── components/                 # Componentes reutilizables
│   │   ├── layout/
│   │   │   ├── Navbar.vue
│   │   │   ├── Sidebar.vue
│   │   │   └── Footer.vue
│   │   ├── vehiculos/
│   │   │   ├── FormularioRegistro.vue
│   │   │   ├── TablaVehiculos.vue
│   │   │   └── DetalleVehiculo.vue
│   │   └── common/
│   │       ├── ConfirmDialog.vue
│   │       └── LoadingSpinner.vue
│   │
│   ├── views/                      # Páginas/Vistas
│   │   ├── Login.vue
│   │   ├── Dashboard.vue
│   │   ├── Vehiculos/
│   │   │   ├── ListaVehiculos.vue
│   │   │   └── RegistroVehiculo.vue
│   │   ├── Clientes/
│   │   ├── Reportes/
│   │   └── Configuracion/
│   │
│   ├── stores/                     # Pinia Stores
│   │   ├── auth.js
│   │   ├── vehiculos.js
│   │   ├── parqueadero.js
│   │   └── caja.js
│   │
│   ├── router/                     # Rutas
│   │   └── index.js
│   │
│   ├── services/                   # Servicios API
│   │   ├── api.js
│   │   ├── auth.service.js
│   │   ├── vehiculos.service.js
│   │   └── reportes.service.js
│   │
│   ├── utils/                      # Utilidades
│   │   ├── formatters.js
│   │   ├── validators.js
│   │   └── constants.js
│   │
│   ├── assets/                     # Recursos estáticos
│   ├── App.vue
│   └── main.js
│
├── public/
├── package.json
└── vite.config.js
```

---

## 🗄️ BASE DE DATOS

### Modelo Entidad-Relación

```
┌─────────────────┐         ┌──────────────────┐
│    USUARIOS     │         │    CLIENTES      │
├─────────────────┤         ├──────────────────┤
│ id              │         │ id               │
│ username        │         │ nombre           │
│ password        │         │ identificacion   │
│ nombre          │         │ telefono         │
│ rol             │         │ email            │
│ activo          │         │ tipo_cliente     │
└─────────────────┘         └──────────────────┘
                                     │
                                     │ 1:N
                                     ▼
┌─────────────────┐         ┌──────────────────┐
│  VEHICULOS      │◄────────│  REGISTROS       │
├─────────────────┤   1:N   ├──────────────────┤
│ id              │         │ id               │
│ placa           │         │ vehiculo_id      │
│ tipo            │         │ cliente_id       │
│ propietario     │         │ puesto_id        │
└─────────────────┘         │ fecha_ingreso    │
                            │ fecha_salida     │
        ┌───────────────────│ hora_ingreso     │
        │                   │ hora_salida      │
        │                   │ tiempo_total     │
        │ 1:N               │ monto_total      │
        │                   │ estado           │
        │                   │ ticket_numero    │
        ▼                   └──────────────────┘
┌─────────────────┐                 │
│    PUESTOS      │                 │ N:1
├─────────────────┤                 ▼
│ id              │         ┌──────────────────┐
│ numero          │         │    TURNOS        │
│ tipo            │         ├──────────────────┤
│ estado          │         │ id               │
│ ubicacion       │         │ usuario_id       │
└─────────────────┘         │ fecha_inicio     │
                            │ fecha_cierre     │
┌─────────────────┐         │ monto_inicial    │
│    TARIFAS      │         │ monto_final      │
├─────────────────┤         │ total_ingresos   │
│ id              │         │ estado           │
│ tipo_vehiculo   │         └──────────────────┘
│ tipo_tarifa     │
│ valor           │         ┌──────────────────┐
│ tiempo_minimo   │         │  TRANSACCIONES   │
└─────────────────┘         ├──────────────────┤
                            │ id               │
┌─────────────────┐         │ registro_id      │
│  CAMARAS        │         │ turno_id         │
├─────────────────┤         │ tipo             │
│ id              │         │ monto            │
│ nombre          │         │ metodo_pago      │
│ ubicacion       │         │ fecha_hora       │
│ ip_address      │         └──────────────────┘
│ tipo            │
│ activa          │         ┌──────────────────┐
└─────────────────┘         │  CONFIGURACION   │
                            ├──────────────────┤
┌─────────────────┐         │ id               │
│  SUSCRIPCIONES  │         │ clave            │
├─────────────────┤         │ valor            │
│ id              │         │ descripcion      │
│ cliente_id      │         └──────────────────┘
│ tipo            │
│ fecha_inicio    │
│ fecha_fin       │
│ monto           │
│ estado          │
└─────────────────┘
```

### Tablas Principales

#### 1. USUARIOS
```sql
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  rol VARCHAR(20) NOT NULL, -- 'ADMIN', 'OPERARIO'
  activo BOOLEAN DEFAULT true,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. CLIENTES
```sql
CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  identificacion VARCHAR(20) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  email VARCHAR(100),
  direccion TEXT,
  tipo_cliente VARCHAR(20) NOT NULL, -- 'MENSUAL', 'QUINCENAL', 'OCASIONAL'
  activo BOOLEAN DEFAULT true,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 3. VEHICULOS
```sql
CREATE TABLE vehiculos (
  id SERIAL PRIMARY KEY,
  placa VARCHAR(10) UNIQUE NOT NULL,
  tipo VARCHAR(20) NOT NULL, -- 'AUTO', 'MOTO', 'CAMIONETA'
  marca VARCHAR(50),
  modelo VARCHAR(50),
  color VARCHAR(30),
  propietario VARCHAR(100),
  observaciones TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 4. REGISTROS
```sql
CREATE TABLE registros (
  id SERIAL PRIMARY KEY,
  vehiculo_id INTEGER REFERENCES vehiculos(id),
  cliente_id INTEGER REFERENCES clientes(id),
  puesto_id INTEGER REFERENCES puestos(id),
  fecha_ingreso DATE NOT NULL,
  hora_ingreso TIME NOT NULL,
  fecha_salida DATE,
  hora_salida TIME,
  tiempo_total INTEGER, -- en minutos
  monto_total DECIMAL(10,2),
  descuento DECIMAL(10,2) DEFAULT 0,
  estado VARCHAR(20) NOT NULL, -- 'ACTIVO', 'FINALIZADO', 'CANCELADO'
  ticket_numero VARCHAR(20) UNIQUE,
  usuario_ingreso_id INTEGER REFERENCES usuarios(id),
  usuario_salida_id INTEGER REFERENCES usuarios(id),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 5. PUESTOS
```sql
CREATE TABLE puestos (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(10) UNIQUE NOT NULL,
  tipo VARCHAR(20) NOT NULL, -- 'AUTO', 'MOTO', 'DISCAPACITADOS'
  estado VARCHAR(20) NOT NULL, -- 'DISPONIBLE', 'OCUPADO', 'RESERVADO', 'MANTENIMIENTO'
  ubicacion VARCHAR(50),
  observaciones TEXT
);
```

---

## 🔄 FLUJOS DEL SISTEMA

### Flujo 1: Ingreso de Vehículo

```
┌─────────────────────────────────────────────────────────────┐
│ 1. CAPTURA DE PLACA (Automática o Manual)                   │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. VERIFICACIÓN                                              │
│    - ¿La placa existe en el sistema?                         │
│    - ¿Hay espacios disponibles?                              │
│    - ¿Es cliente mensual/quincenal?                          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. REGISTRO EN BASE DE DATOS                                 │
│    - Guardar vehículo (si es nuevo)                          │
│    - Crear registro de ingreso                               │
│    - Asignar puesto                                           │
│    - Generar ticket                                           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. ACTUALIZAR ESTADO DEL PARQUEADERO                         │
│    - Marcar puesto como OCUPADO                              │
│    - Reducir espacios disponibles                             │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. GENERAR Y ENTREGAR TICKET                                 │
│    - Número de ticket                                         │
│    - Placa del vehículo                                       │
│    - Hora de ingreso                                          │
│    - Puesto asignado                                          │
└─────────────────────────────────────────────────────────────┘
```

### Flujo 2: Salida de Vehículo y Cobro

```
┌─────────────────────────────────────────────────────────────┐
│ 1. BUSCAR REGISTRO                                           │
│    Input: Placa o Ticket                                     │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. CALCULAR TIEMPO Y COSTO                                   │
│    - Tiempo total = Hora salida - Hora ingreso               │
│    - Obtener tarifa aplicable                                │
│    - Calcular monto = Tiempo × Tarifa                        │
│    - Aplicar descuentos (si aplica)                          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. VERIFICAR TIPO DE CLIENTE                                 │
│    ┌──────────────┬──────────────┬──────────────┐           │
│    │   MENSUAL    │  QUINCENAL   │  OCASIONAL   │           │
│    │ Sin cobro    │ Sin cobro    │ Cobrar monto │           │
│    └──────────────┴──────────────┴──────────────┘           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. PROCESAR PAGO                                             │
│    - Registrar transacción                                   │
│    - Método de pago (Efectivo, Tarjeta, Transferencia)      │
│    - Actualizar turno de caja                                │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. ACTUALIZAR REGISTROS                                      │
│    - Marcar registro como FINALIZADO                         │
│    - Liberar puesto (DISPONIBLE)                             │
│    - Aumentar espacios disponibles                            │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. GENERAR RECIBO                                            │
│    - Datos del vehículo                                      │
│    - Tiempo estacionado                                      │
│    - Monto cobrado                                            │
└─────────────────────────────────────────────────────────────┘
```

### Flujo 3: Autenticación de Usuario

```
┌─────────────────────────────────────────────────────────────┐
│ 1. USUARIO INGRESA CREDENCIALES                              │
│    - Username                                                 │
│    - Password                                                 │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. BACKEND VALIDA CREDENCIALES                               │
│    - Buscar usuario por username                             │
│    - Comparar password hasheado                              │
└────────────────┬────────────────────────────────────────────┘
                 │
           ┌─────┴─────┐
           │           │
      VÁLIDO        INVÁLIDO
           │           │
           ▼           ▼
     ┌─────────┐  ┌─────────┐
     │ GENERAR │  │ ERROR   │
     │  TOKEN  │  │  401    │
     │  JWT    │  └─────────┘
     └────┬────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. RETORNAR TOKEN AL FRONTEND                                │
│    {                                                          │
│      "access_token": "eyJhbGc...",                           │
│      "user": {                                                │
│        "id": 1,                                               │
│        "username": "operario1",                               │
│        "rol": "OPERARIO"                                      │
│      }                                                         │
│    }                                                          │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. FRONTEND GUARDA TOKEN                                     │
│    - LocalStorage o Cookie                                    │
│    - Incluir en todas las peticiones futuras                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🏗️ MÓDULOS DEL BACKEND (NESTJS)

### 1. Módulo de Autenticación (AUTH)

**Propósito:** Gestionar login, logout y protección de rutas.

**Archivos principales:**

#### auth.service.ts
```typescript
// Lógica de autenticación
export class AuthService {
  async login(username: string, password: string) {
    // 1. Buscar usuario
    // 2. Validar contraseña
    // 3. Generar token JWT
    // 4. Retornar token
  }

  async validateUser(userId: number) {
    // Validar si el usuario existe y está activo
  }
}
```

#### jwt.strategy.ts
```typescript
// Estrategia para validar tokens JWT
export class JwtStrategy extends PassportStrategy(Strategy) {
  async validate(payload: any) {
    // Extraer información del token
    // Retornar datos del usuario
  }
}
```

#### jwt-auth.guard.ts
```typescript
// Protege rutas que requieren autenticación
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

### 2. Módulo de Vehículos

**Propósito:** Gestionar todo lo relacionado con vehículos.

**Funcionalidades:**
- Registrar nuevo vehículo
- Buscar vehículo por placa
- Listar todos los vehículos
- Actualizar información del vehículo

#### vehiculos.controller.ts
```typescript
@Controller('api/vehiculos')
export class VehiculosController {
  @Post('registrar')
  async registrarVehiculo(@Body() dto: CreateVehiculoDto) {
    // Endpoint para registrar vehículo
  }

  @Get(':placa')
  async buscarPorPlaca(@Param('placa') placa: string) {
    // Endpoint para buscar por placa
  }
}
```

### 3. Módulo de Registros

**Propósito:** Controlar ingresos y salidas del parqueadero.

**Funcionalidades:**
- Registrar ingreso de vehículo
- Registrar salida y calcular cobro
- Listar vehículos activos
- Historial de registros

### 4. Módulo de Clientes

**Propósito:** Gestionar clientes mensuales y quincenales.

**Funcionalidades:**
- Registrar cliente
- Crear suscripción mensual/quincenal
- Renovar suscripción
- Listar clientes activos

### 5. Módulo de Caja

**Propósito:** Control de turnos y movimientos de dinero.

**Funcionalidades:**
- Abrir turno
- Registrar transacciones
- Cerrar turno
- Cuadre de caja

### 6. Módulo de Reportes

**Propósito:** Generar reportes y exportar a Excel.

**Funcionalidades:**
- Reporte de ingresos por fecha
- Reporte de vehículos más frecuentes
- Reporte de ocupación del parqueadero
- Exportar a Excel

---

## 📝 GUÍA DE DESARROLLO PASO A PASO

### FASE 1: Configuración Inicial del Backend (Días 1-2)

#### Paso 1.1: Instalar Dependencias

```bash
# Ya tienes NestJS instalado, ahora instalamos lo adicional
cd backend

# Dependencias de base de datos
npm install @nestjs/typeorm typeorm pg

# Dependencias de autenticación
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm install -D @types/bcrypt @types/passport-jwt

# Dependencias de validación
npm install class-validator class-transformer

# Dependencias de configuración
npm install @nestjs/config

# Dependencias para Excel
npm install exceljs

# Dependencias de documentación
npm install @nestjs/swagger swagger-ui-express
```

#### Paso 1.2: Configurar Variables de Entorno

Crear archivo `.env`:
```env
# Base de Datos
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_DATABASE=parqueadero_db

# JWT
JWT_SECRET=tu_clave_secreta_muy_segura_cambiar_en_produccion
JWT_EXPIRATION=24h

# Aplicación
PORT=3000
NODE_ENV=development

# Configuración del parqueadero
ESPACIOS_TOTALES=50
ESPACIOS_MOTOS=20
ESPACIOS_AUTOS=30
```

#### Paso 1.3: Configurar TypeORM

Crear `src/config/database.config.ts`:
```typescript
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true, // Solo en desarrollo!
  logging: true,
};
```

### FASE 2: Crear Entidades (Días 3-4)

#### Ejemplo de Entidad Usuario

```typescript
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ length: 255 })
  password: string;

  @Column({ length: 100 })
  nombre: string;

  @Column({ nullable: true })
  email: string;

  @Column({ length: 20 })
  rol: string; // 'ADMIN' | 'OPERARIO'

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  creado_en: Date;
}
```

### FASE 3: Implementar Autenticación (Días 5-6)

### FASE 4: Desarrollar Módulos de Negocio (Días 7-15)

### FASE 5: Crear Frontend con Vue 3 (Días 16-25)

### FASE 6: Pruebas y Ajustes (Días 26-30)

---

## 🔒 SEGURIDAD Y BUENAS PRÁCTICAS

### 1. Seguridad de Contraseñas

```typescript
import * as bcrypt from 'bcrypt';

// NUNCA guardes contraseñas en texto plano
async hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// Siempre compara con hash
async comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### 2. Validación de Datos

```typescript
import { IsString, IsNotEmpty, MinLength, IsEmail } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  username: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEmail()
  email: string;
}
```

### 3. Manejo de Errores

```typescript
// Usa excepciones apropiadas
if (!usuario) {
  throw new NotFoundException('Usuario no encontrado');
}

if (espaciosDisponibles === 0) {
  throw new BadRequestException('No hay espacios disponibles');
}
```

### 4. Variables de Entorno

```typescript
// NUNCA subas .env a Git
// Usa .env.example como plantilla
// Lee valores con ConfigService
constructor(private configService: ConfigService) {
  const jwtSecret = this.configService.get<string>('JWT_SECRET');
}
```

---

## 📊 PRÓXIMOS PASOS

1. **Revisar esta guía completa**
2. **Configurar el entorno de desarrollo**
3. **Crear la base de datos PostgreSQL**
4. **Implementar módulos uno por uno**
5. **Probar cada funcionalidad**
6. **Desarrollar el frontend**
7. **Realizar pruebas integrales**
8. **Desplegar a producción**

---

## 📚 RECURSOS ADICIONALES

- [Documentación NestJS](https://docs.nestjs.com)
- [Documentación Vue 3](https://vuejs.org)
- [Documentación TypeORM](https://typeorm.io)
- [Documentación Vuetify](https://vuetifyjs.com)
- [Documentación PostgreSQL](https://www.postgresql.org/docs/)

---

**¡Felicidades! Ahora tienes una guía completa para desarrollar tu sistema de parqueadero inteligente.**

Esta guía te acompañará en cada paso del desarrollo. En los próximos documentos, profundizaremos en cada módulo con código completo y explicaciones detalladas.
