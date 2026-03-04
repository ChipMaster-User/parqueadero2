# 🗄️ ENTIDADES DE BASE DE DATOS - BACKEND

Este archivo contiene todas las entidades TypeORM que representan las tablas de la base de datos.

---

## 📘 ¿Qué es una Entidad?

Una **entidad** es una clase de TypeScript que representa una tabla en la base de datos.

**Ejemplo simple:**
```typescript
@Entity('usuarios')  // ← Nombre de la tabla
export class Usuario {
  @Column()  // ← Columna en la tabla
  nombre: string;
}
```

**Decoradores importantes:**
- `@Entity()`: Define que esta clase es una tabla
- `@PrimaryGeneratedColumn()`: ID que se genera automáticamente
- `@Column()`: Define una columna normal
- `@CreateDateColumn()`: Fecha que se crea automáticamente
- `@OneToMany()` / `@ManyToOne()`: Relaciones entre tablas

---

## 1️⃣ ENTIDAD: Usuario
**Archivo:** `src/modules/usuarios/entities/usuario.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn,
  OneToMany 
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Turno } from '../../caja/entities/turno.entity';
import { Registro } from '../../vehiculos/entities/registro-vehiculo.entity';

/**
 * Entidad Usuario
 * 
 * Representa a los usuarios del sistema (administradores y operarios)
 * que pueden iniciar sesión y realizar operaciones.
 */
@Entity('usuarios')
export class Usuario {
  // ID único del usuario (se genera automáticamente)
  @PrimaryGeneratedColumn()
  id: number;

  // Nombre de usuario para login (debe ser único)
  @Column({ unique: true, length: 50 })
  username: string;

  // Contraseña hasheada (nunca se guarda en texto plano)
  @Column({ length: 255 })
  @Exclude() // No incluir la contraseña cuando se serializa a JSON
  password: string;

  // Nombre completo del usuario
  @Column({ length: 100 })
  nombre: string;

  // Email (opcional)
  @Column({ nullable: true, length: 100 })
  email: string;

  // Rol del usuario: 'ADMIN' o 'OPERARIO'
  @Column({ 
    type: 'enum',
    enum: ['ADMIN', 'OPERARIO'],
    default: 'OPERARIO'
  })
  rol: 'ADMIN' | 'OPERARIO';

  // Indica si el usuario está activo
  @Column({ default: true })
  activo: boolean;

  // Fecha de creación (se asigna automáticamente)
  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  // Fecha de última actualización (se actualiza automáticamente)
  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;

  // RELACIONES
  
  // Un usuario puede tener muchos turnos de caja
  @OneToMany(() => Turno, turno => turno.usuario)
  turnos: Turno[];

  // Un usuario puede registrar muchos ingresos de vehículos
  @OneToMany(() => Registro, registro => registro.usuario_ingreso)
  registros_ingreso: Registro[];

  // Un usuario puede registrar muchas salidas de vehículos
  @OneToMany(() => Registro, registro => registro.usuario_salida)
  registros_salida: Registro[];
}
```

**Explicación detallada:**

1. **@Entity('usuarios')**: Le dice a TypeORM que esta clase representa la tabla "usuarios"
2. **@PrimaryGeneratedColumn()**: El ID se incrementa automáticamente (1, 2, 3...)
3. **@Exclude()**: Esta contraseña NO se enviará al frontend por seguridad
4. **enum: ['ADMIN', 'OPERARIO']**: Solo acepta estos dos valores
5. **@CreateDateColumn()**: TypeORM asigna la fecha actual automáticamente
6. **@OneToMany()**: Define relación 1 a muchos (un usuario → muchos turnos)

---

## 2️⃣ ENTIDAD: Cliente
**Archivo:** `src/modules/clientes/entities/cliente.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn,
  OneToMany 
} from 'typeorm';
import { Suscripcion } from './suscripcion.entity';
import { Registro } from '../../vehiculos/entities/registro-vehiculo.entity';

/**
 * Entidad Cliente
 * 
 * Representa a los clientes del parqueadero.
 * Pueden ser mensuales, quincenales u ocasionales.
 */
@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  // Nombre completo del cliente
  @Column({ length: 100 })
  nombre: string;

  // Número de identificación (cédula, NIT, etc.)
  @Column({ unique: true, length: 20 })
  identificacion: string;

  // Teléfono de contacto
  @Column({ length: 20, nullable: true })
  telefono: string;

  // Email
  @Column({ length: 100, nullable: true })
  email: string;

  // Dirección
  @Column({ type: 'text', nullable: true })
  direccion: string;

  // Tipo de cliente
  @Column({ 
    type: 'enum',
    enum: ['MENSUAL', 'QUINCENAL', 'OCASIONAL'],
    default: 'OCASIONAL'
  })
  tipo_cliente: 'MENSUAL' | 'QUINCENAL' | 'OCASIONAL';

  // Indica si el cliente está activo
  @Column({ default: true })
  activo: boolean;

  // Observaciones adicionales
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  // RELACIONES
  
  // Un cliente puede tener muchas suscripciones (historial)
  @OneToMany(() => Suscripcion, suscripcion => suscripcion.cliente)
  suscripciones: Suscripcion[];

  // Un cliente puede tener muchos registros de parqueadero
  @OneToMany(() => Registro, registro => registro.cliente)
  registros: Registro[];
}
```

**Casos de uso:**

- **Cliente Ocasional**: Paga por hora cada vez que viene
- **Cliente Quincenal**: Paga una tarifa fija cada 15 días
- **Cliente Mensual**: Paga una tarifa fija mensual

---

## 3️⃣ ENTIDAD: Suscripción
**Archivo:** `src/modules/clientes/entities/suscripcion.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn,
  ManyToOne,
  JoinColumn 
} from 'typeorm';
import { Cliente } from './cliente.entity';

/**
 * Entidad Suscripción
 * 
 * Representa las suscripciones mensuales o quincenales de los clientes.
 * Permite llevar un historial de todas las suscripciones.
 */
@Entity('suscripciones')
export class Suscripcion {
  @PrimaryGeneratedColumn()
  id: number;

  // ID del cliente (clave foránea)
  @Column()
  cliente_id: number;

  // Tipo de suscripción
  @Column({ 
    type: 'enum',
    enum: ['MENSUAL', 'QUINCENAL'],
    default: 'MENSUAL'
  })
  tipo: 'MENSUAL' | 'QUINCENAL';

  // Fecha de inicio de la suscripción
  @Column({ type: 'date' })
  fecha_inicio: Date;

  // Fecha de finalización de la suscripción
  @Column({ type: 'date' })
  fecha_fin: Date;

  // Monto pagado por la suscripción
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto: number;

  // Estado de la suscripción
  @Column({ 
    type: 'enum',
    enum: ['ACTIVA', 'VENCIDA', 'CANCELADA'],
    default: 'ACTIVA'
  })
  estado: 'ACTIVA' | 'VENCIDA' | 'CANCELADA';

  // Placa del vehículo asociado a la suscripción
  @Column({ length: 10, nullable: true })
  placa_vehiculo: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  // RELACIÓN: Una suscripción pertenece a un cliente
  @ManyToOne(() => Cliente, cliente => cliente.suscripciones)
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;
}
```

**Lógica de negocio:**

```typescript
// Verificar si una suscripción está vigente
function estaSuscripcionVigente(suscripcion: Suscripcion): boolean {
  const hoy = new Date();
  return suscripcion.estado === 'ACTIVA' && 
         hoy >= suscripcion.fecha_inicio && 
         hoy <= suscripcion.fecha_fin;
}
```

---

## 4️⃣ ENTIDAD: Vehículo
**Archivo:** `src/modules/vehiculos/entities/vehiculo.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn,
  OneToMany 
} from 'typeorm';
import { Registro } from './registro-vehiculo.entity';

/**
 * Entidad Vehículo
 * 
 * Almacena información de todos los vehículos que han ingresado
 * al parqueadero. La placa es única.
 */
@Entity('vehiculos')
export class Vehiculo {
  @PrimaryGeneratedColumn()
  id: number;

  // Placa del vehículo (única e identificadora)
  @Column({ unique: true, length: 10 })
  placa: string;

  // Tipo de vehículo
  @Column({ 
    type: 'enum',
    enum: ['AUTO', 'MOTO', 'CAMIONETA', 'CAMION'],
    default: 'AUTO'
  })
  tipo: 'AUTO' | 'MOTO' | 'CAMIONETA' | 'CAMION';

  // Marca del vehículo (opcional)
  @Column({ length: 50, nullable: true })
  marca: string;

  // Modelo del vehículo (opcional)
  @Column({ length: 50, nullable: true })
  modelo: string;

  // Color del vehículo (opcional)
  @Column({ length: 30, nullable: true })
  color: string;

  // Nombre del propietario (opcional)
  @Column({ length: 100, nullable: true })
  propietario: string;

  // Observaciones sobre el vehículo
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  // RELACIÓN: Un vehículo puede tener muchos registros (historial)
  @OneToMany(() => Registro, registro => registro.vehiculo)
  registros: Registro[];
}
```

**Ejemplo de datos:**
```json
{
  "placa": "ABC123",
  "tipo": "AUTO",
  "marca": "Toyota",
  "modelo": "Corolla",
  "color": "Rojo",
  "propietario": "Juan Pérez"
}
```

---

## 5️⃣ ENTIDAD: Registro (Ingreso/Salida)
**Archivo:** `src/modules/vehiculos/entities/registro-vehiculo.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany 
} from 'typeorm';
import { Vehiculo } from './vehiculo.entity';
import { Cliente } from '../../clientes/entities/cliente.entity';
import { Puesto } from '../../parqueadero/entities/puesto.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Transaccion } from '../../caja/entities/transaccion.entity';

/**
 * Entidad Registro
 * 
 * Representa cada ingreso y salida de un vehículo del parqueadero.
 * Es la tabla más importante del sistema.
 */
@Entity('registros')
export class Registro {
  @PrimaryGeneratedColumn()
  id: number;

  // CLAVES FORÁNEAS
  @Column()
  vehiculo_id: number;

  @Column({ nullable: true })
  cliente_id: number;

  @Column({ nullable: true })
  puesto_id: number;

  @Column({ nullable: true })
  usuario_ingreso_id: number;

  @Column({ nullable: true })
  usuario_salida_id: number;

  // DATOS DE INGRESO
  @Column({ type: 'date' })
  fecha_ingreso: Date;

  @Column({ type: 'time' })
  hora_ingreso: string;

  // DATOS DE SALIDA
  @Column({ type: 'date', nullable: true })
  fecha_salida: Date;

  @Column({ type: 'time', nullable: true })
  hora_salida: string;

  // CÁLCULOS
  // Tiempo total en minutos
  @Column({ type: 'integer', nullable: true })
  tiempo_total: number;

  // Monto total a pagar
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  monto_total: number;

  // Descuento aplicado
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  descuento: number;

  // ESTADO DEL REGISTRO
  @Column({ 
    type: 'enum',
    enum: ['ACTIVO', 'FINALIZADO', 'CANCELADO'],
    default: 'ACTIVO'
  })
  estado: 'ACTIVO' | 'FINALIZADO' | 'CANCELADO';

  // Número de ticket único
  @Column({ unique: true, length: 20 })
  ticket_numero: string;

  // Observaciones
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  // RELACIONES
  @ManyToOne(() => Vehiculo, vehiculo => vehiculo.registros)
  @JoinColumn({ name: 'vehiculo_id' })
  vehiculo: Vehiculo;

  @ManyToOne(() => Cliente, cliente => cliente.registros, { nullable: true })
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;

  @ManyToOne(() => Puesto, { nullable: true })
  @JoinColumn({ name: 'puesto_id' })
  puesto: Puesto;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'usuario_ingreso_id' })
  usuario_ingreso: Usuario;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'usuario_salida_id' })
  usuario_salida: Usuario;

  @OneToMany(() => Transaccion, transaccion => transaccion.registro)
  transacciones: Transaccion[];
}
```

**Flujo de vida de un Registro:**

```
1. INGRESO
   - estado: ACTIVO
   - fecha_ingreso: 2024-02-16
   - hora_ingreso: 14:30
   - ticket_numero: TICK-001

2. VEHÍCULO ESTACIONADO
   - estado: ACTIVO (mientras está adentro)

3. SALIDA
   - fecha_salida: 2024-02-16
   - hora_salida: 17:45
   - tiempo_total: 195 minutos (3h 15min)
   - monto_total: $15.000
   - estado: FINALIZADO
```

---

## 6️⃣ ENTIDAD: Puesto
**Archivo:** `src/modules/parqueadero/entities/puesto.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn 
} from 'typeorm';

/**
 * Entidad Puesto
 * 
 * Representa cada espacio físico del parqueadero.
 */
@Entity('puestos')
export class Puesto {
  @PrimaryGeneratedColumn()
  id: number;

  // Número del puesto (ej: "A-01", "B-15", "M-03")
  @Column({ unique: true, length: 10 })
  numero: string;

  // Tipo de puesto
  @Column({ 
    type: 'enum',
    enum: ['AUTO', 'MOTO', 'DISCAPACITADOS', 'CARGA'],
    default: 'AUTO'
  })
  tipo: 'AUTO' | 'MOTO' | 'DISCAPACITADOS' | 'CARGA';

  // Estado del puesto
  @Column({ 
    type: 'enum',
    enum: ['DISPONIBLE', 'OCUPADO', 'RESERVADO', 'MANTENIMIENTO'],
    default: 'DISPONIBLE'
  })
  estado: 'DISPONIBLE' | 'OCUPADO' | 'RESERVADO' | 'MANTENIMIENTO';

  // Ubicación física (ej: "Piso 1, Sector A")
  @Column({ length: 50, nullable: true })
  ubicacion: string;

  // Observaciones
  @Column({ type: 'text', nullable: true })
  observaciones: string;
}
```

**Ejemplo de configuración inicial:**
```typescript
// Crear puestos automáticamente
const puestos = [];
// Puestos de motos: M-01 a M-20
for (let i = 1; i <= 20; i++) {
  puestos.push({
    numero: `M-${i.toString().padStart(2, '0')}`,
    tipo: 'MOTO',
    estado: 'DISPONIBLE'
  });
}
// Puestos de autos: A-01 a A-30
for (let i = 1; i <= 30; i++) {
  puestos.push({
    numero: `A-${i.toString().padStart(2, '0')}`,
    tipo: 'AUTO',
    estado: 'DISPONIBLE'
  });
}
```

---

## 7️⃣ ENTIDAD: Tarifa
**Archivo:** `src/modules/parqueadero/entities/tarifa.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn 
} from 'typeorm';

/**
 * Entidad Tarifa
 * 
 * Define los precios para diferentes tipos de vehículos y períodos.
 */
@Entity('tarifas')
export class Tarifa {
  @PrimaryGeneratedColumn()
  id: number;

  // Tipo de vehículo
  @Column({ 
    type: 'enum',
    enum: ['AUTO', 'MOTO', 'CAMIONETA', 'CAMION']
  })
  tipo_vehiculo: 'AUTO' | 'MOTO' | 'CAMIONETA' | 'CAMION';

  // Tipo de tarifa
  @Column({ 
    type: 'enum',
    enum: ['HORA', 'DIA', 'NOCHE', 'MENSUAL', 'QUINCENAL']
  })
  tipo_tarifa: 'HORA' | 'DIA' | 'NOCHE' | 'MENSUAL' | 'QUINCENAL';

  // Valor en pesos
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  valor: number;

  // Tiempo mínimo en minutos (para tarifa por hora)
  @Column({ type: 'integer', nullable: true })
  tiempo_minimo: number;

  // Indica si la tarifa está activa
  @Column({ default: true })
  activa: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}
```

**Ejemplo de tarifas:**
```json
[
  {
    "tipo_vehiculo": "AUTO",
    "tipo_tarifa": "HORA",
    "valor": 3000,
    "tiempo_minimo": 60
  },
  {
    "tipo_vehiculo": "MOTO",
    "tipo_tarifa": "HORA",
    "valor": 2000,
    "tiempo_minimo": 60
  },
  {
    "tipo_vehiculo": "AUTO",
    "tipo_tarifa": "DIA",
    "valor": 25000,
    "tiempo_minimo": null
  },
  {
    "tipo_vehiculo": "AUTO",
    "tipo_tarifa": "MENSUAL",
    "valor": 300000,
    "tiempo_minimo": null
  }
]
```

---

## 8️⃣ ENTIDAD: Turno
**Archivo:** `src/modules/caja/entities/turno.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany 
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Transaccion } from './transaccion.entity';

/**
 * Entidad Turno
 * 
 * Representa un turno de caja de un operario.
 * Controla el inicio, cierre y cuadre de caja.
 */
@Entity('turnos')
export class Turno {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  usuario_id: number;

  // Fecha y hora de inicio del turno
  @Column({ type: 'timestamp' })
  fecha_inicio: Date;

  // Fecha y hora de cierre del turno
  @Column({ type: 'timestamp', nullable: true })
  fecha_cierre: Date;

  // Monto inicial en caja
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto_inicial: number;

  // Monto final en caja
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  monto_final: number;

  // Total de ingresos durante el turno
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_ingresos: number;

  // Total de egresos durante el turno
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_egresos: number;

  // Estado del turno
  @Column({ 
    type: 'enum',
    enum: ['ABIERTO', 'CERRADO'],
    default: 'ABIERTO'
  })
  estado: 'ABIERTO' | 'CERRADO';

  // Observaciones del turno
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  // RELACIONES
  @ManyToOne(() => Usuario, usuario => usuario.turnos)
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @OneToMany(() => Transaccion, transaccion => transaccion.turno)
  transacciones: Transaccion[];
}
```

**Flujo de un turno:**
```typescript
// 1. Abrir turno
const turno = {
  usuario_id: 1,
  fecha_inicio: new Date(),
  monto_inicial: 50000, // Base de caja
  estado: 'ABIERTO'
};

// 2. Durante el turno se registran transacciones
// ... el operario cobra vehículos ...

// 3. Cerrar turno
turno.fecha_cierre = new Date();
turno.total_ingresos = 250000; // Suma de todas las transacciones
turno.monto_final = turno.monto_inicial + turno.total_ingresos;
turno.estado = 'CERRADO';
```

---

## 9️⃣ ENTIDAD: Transacción
**Archivo:** `src/modules/caja/entities/transaccion.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn 
} from 'typeorm';
import { Registro } from '../../vehiculos/entities/registro-vehiculo.entity';
import { Turno } from './turno.entity';

/**
 * Entidad Transacción
 * 
 * Registra cada movimiento de dinero en la caja.
 */
@Entity('transacciones')
export class Transaccion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  registro_id: number;

  @Column()
  turno_id: number;

  // Tipo de transacción
  @Column({ 
    type: 'enum',
    enum: ['INGRESO', 'EGRESO']
  })
  tipo: 'INGRESO' | 'EGRESO';

  // Monto de la transacción
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto: number;

  // Método de pago
  @Column({ 
    type: 'enum',
    enum: ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'OTRO'],
    default: 'EFECTIVO'
  })
  metodo_pago: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'OTRO';

  // Descripción de la transacción
  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @CreateDateColumn({ type: 'timestamp' })
  fecha_hora: Date;

  // RELACIONES
  @ManyToOne(() => Registro, registro => registro.transacciones, { nullable: true })
  @JoinColumn({ name: 'registro_id' })
  registro: Registro;

  @ManyToOne(() => Turno, turno => turno.transacciones)
  @JoinColumn({ name: 'turno_id' })
  turno: Turno;
}
```

---

## 🔟 ENTIDAD: Cámara
**Archivo:** `src/modules/camaras/entities/camara.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn 
} from 'typeorm';

/**
 * Entidad Cámara
 * 
 * Registra las cámaras de reconocimiento de placas configuradas.
 */
@Entity('camaras')
export class Camara {
  @PrimaryGeneratedColumn()
  id: number;

  // Nombre de la cámara
  @Column({ length: 100 })
  nombre: string;

  // Ubicación física
  @Column({ 
    type: 'enum',
    enum: ['ENTRADA', 'SALIDA', 'INTERNA']
  })
  ubicacion: 'ENTRADA' | 'SALIDA' | 'INTERNA';

  // Dirección IP de la cámara
  @Column({ length: 50, nullable: true })
  ip_address: string;

  // Tipo de cámara
  @Column({ length: 50, nullable: true })
  tipo: string;

  // URL del stream de video
  @Column({ length: 255, nullable: true })
  url_stream: string;

  // Indica si la cámara está activa
  @Column({ default: true })
  activa: boolean;

  // Configuración adicional en JSON
  @Column({ type: 'json', nullable: true })
  configuracion: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp' })
  creado_en: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}
```

---

## 1️⃣1️⃣ ENTIDAD: Configuración
**Archivo:** `src/modules/configuracion/entities/configuracion.entity.ts`

```typescript
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn,
  UpdateDateColumn 
} from 'typeorm';

/**
 * Entidad Configuración
 * 
 * Almacena configuraciones del sistema en formato clave-valor.
 */
@Entity('configuracion')
export class Configuracion {
  @PrimaryGeneratedColumn()
  id: number;

  // Clave única de configuración
  @Column({ unique: true, length: 100 })
  clave: string;

  // Valor de la configuración
  @Column({ type: 'text' })
  valor: string;

  // Descripción de la configuración
  @Column({ type: 'text', nullable: true })
  descripcion: string;

  // Tipo de dato
  @Column({ 
    type: 'enum',
    enum: ['STRING', 'NUMBER', 'BOOLEAN', 'JSON'],
    default: 'STRING'
  })
  tipo: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'JSON';

  @UpdateDateColumn({ type: 'timestamp' })
  actualizado_en: Date;
}
```

**Ejemplo de configuraciones:**
```json
[
  {
    "clave": "NOMBRE_PARQUEADERO",
    "valor": "Parqueadero El Seguro",
    "tipo": "STRING"
  },
  {
    "clave": "LOGO_URL",
    "valor": "/uploads/logo.png",
    "tipo": "STRING"
  },
  {
    "clave": "ESPACIOS_TOTALES_AUTO",
    "valor": "30",
    "tipo": "NUMBER"
  },
  {
    "clave": "ESPACIOS_TOTALES_MOTO",
    "valor": "20",
    "tipo": "NUMBER"
  },
  {
    "clave": "MONEDA",
    "valor": "COP",
    "tipo": "STRING"
  }
]
```

---

## 📊 RESUMEN DE RELACIONES

```
Usuario (1) ←→ (N) Turno
Usuario (1) ←→ (N) Registro (como usuario_ingreso)
Usuario (1) ←→ (N) Registro (como usuario_salida)

Cliente (1) ←→ (N) Suscripción
Cliente (1) ←→ (N) Registro

Vehículo (1) ←→ (N) Registro

Puesto (1) ←→ (N) Registro

Turno (1) ←→ (N) Transacción

Registro (1) ←→ (N) Transacción
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Crear todas las entidades
- [ ] Configurar TypeORM en `app.module.ts`
- [ ] Ejecutar migraciones o sync para crear tablas
- [ ] Crear datos iniciales (seeds):
  - [ ] Usuario admin por defecto
  - [ ] Puestos del parqueadero
  - [ ] Tarifas básicas
  - [ ] Configuraciones del sistema
- [ ] Probar conexión a base de datos
- [ ] Verificar que las tablas se crearon correctamente

---

**Siguiente paso:** Crear los DTOs (Data Transfer Objects) para validación de datos.
