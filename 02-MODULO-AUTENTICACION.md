# 🔐 MÓDULO DE AUTENTICACIÓN - IMPLEMENTACIÓN COMPLETA

Este archivo contiene la implementación completa del módulo de autenticación y autorización.

---

## 📚 ¿QUÉ ES LA AUTENTICACIÓN?

**Autenticación** = Verificar quién eres (Login)
**Autorización** = Verificar qué puedes hacer (Permisos)

**Ejemplo:**
```
1. Usuario ingresa username y password → AUTENTICACIÓN
2. Sistema verifica si es admin u operario → AUTORIZACIÓN
3. Admin puede ver reportes, operario NO → AUTORIZACIÓN
```

---

## 📁 ESTRUCTURA DEL MÓDULO

```
src/modules/auth/
├── auth.module.ts          # Configuración del módulo
├── auth.controller.ts      # Endpoints de login
├── auth.service.ts         # Lógica de autenticación
├── guards/
│   ├── jwt-auth.guard.ts   # Protege rutas con JWT
│   └── roles.guard.ts      # Verifica roles
├── strategies/
│   └── jwt.strategy.ts     # Estrategia JWT de Passport
└── decorators/
    ├── current-user.decorator.ts
    └── roles.decorator.ts
```

---

## 1️⃣ MÓDULO PRINCIPAL
**Archivo:** `src/modules/auth/auth.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { UsuariosModule } from '../usuarios/usuarios.module';

/**
 * Módulo de Autenticación
 * 
 * Maneja todo lo relacionado con login, logout y verificación de usuarios.
 */
@Module({
  imports: [
    // Importar la entidad Usuario para usar el repositorio
    TypeOrmModule.forFeature([Usuario]),
    
    // Importar PassportModule para estrategias de autenticación
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // Configurar JWT con variables de entorno
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRATION') || '24h',
        },
      }),
    }),
    
    // Importar módulo de usuarios
    UsuariosModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule {}
```

**Explicación:**
- `TypeOrmModule.forFeature([Usuario])`: Permite usar el repositorio de Usuario
- `PassportModule`: Biblioteca para manejar autenticación
- `JwtModule`: Biblioteca para crear y validar tokens JWT
- `registerAsync`: Permite usar configuración dinámica desde variables de entorno

---

## 2️⃣ SERVICIO DE AUTENTICACIÓN
**Archivo:** `src/modules/auth/auth.service.ts`

```typescript
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Usuario } from '../usuarios/entities/usuario.entity';
import { LoginDto } from './dto/login.dto';

/**
 * Servicio de Autenticación
 * 
 * Contiene toda la lógica de negocio relacionada con autenticación.
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Método: LOGIN
   * 
   * 1. Busca el usuario por username
   * 2. Verifica si existe y está activo
   * 3. Compara la contraseña
   * 4. Genera un token JWT
   * 5. Retorna el token y datos del usuario
   */
  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    // 1. Buscar usuario por username
    const usuario = await this.usuarioRepository.findOne({
      where: { username },
    });

    // 2. Verificar si el usuario existe
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3. Verificar si el usuario está activo
    if (!usuario.activo) {
      throw new UnauthorizedException('Usuario inactivo');
    }

    // 4. Verificar la contraseña
    const esPasswordValido = await bcrypt.compare(password, usuario.password);
    if (!esPasswordValido) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 5. Generar token JWT
    const payload = {
      sub: usuario.id,
      username: usuario.username,
      rol: usuario.rol,
    };

    const access_token = this.jwtService.sign(payload);

    // 6. Retornar respuesta
    return {
      access_token,
      user: {
        id: usuario.id,
        username: usuario.username,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }

  /**
   * Método: VALIDAR USUARIO POR ID
   * 
   * Usado por JwtStrategy para verificar que el usuario del token existe
   */
  async validateUser(userId: number): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: userId, activo: true },
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return usuario;
  }

  /**
   * Método: CAMBIAR CONTRASEÑA
   * 
   * Permite al usuario cambiar su contraseña
   */
  async cambiarPassword(
    userId: number,
    passwordActual: string,
    passwordNuevo: string,
  ) {
    // 1. Buscar usuario
    const usuario = await this.usuarioRepository.findOne({
      where: { id: userId },
    });

    if (!usuario) {
      throw new BadRequestException('Usuario no encontrado');
    }

    // 2. Verificar contraseña actual
    const esPasswordValido = await bcrypt.compare(passwordActual, usuario.password);
    if (!esPasswordValido) {
      throw new BadRequestException('Contraseña actual incorrecta');
    }

    // 3. Hashear nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordNuevo, salt);

    // 4. Actualizar contraseña
    usuario.password = passwordHash;
    await this.usuarioRepository.save(usuario);

    return { message: 'Contraseña actualizada exitosamente' };
  }

  /**
   * Método: LOGOUT
   * 
   * En JWT el logout se maneja del lado del cliente eliminando el token.
   * Opcionalmente, se puede implementar una lista negra de tokens.
   */
  async logout() {
    // El cliente debe eliminar el token
    return { message: 'Sesión cerrada exitosamente' };
  }
}
```

**Conceptos clave:**

1. **Hashing de contraseñas con bcrypt:**
```typescript
// Crear hash
const salt = await bcrypt.genSalt(10); // Factor de costo: 10
const hash = await bcrypt.hash('miPassword123', salt);
// Resultado: $2b$10$N9qo8uLOickgx2ZMRZoMye...

// Comparar
const esValido = await bcrypt.compare('miPassword123', hash);
// true o false
```

2. **JWT Payload:**
```javascript
{
  "sub": 1,           // Subject: ID del usuario
  "username": "admin",
  "rol": "ADMIN",
  "iat": 1707954000,  // Issued At: Cuándo se creó
  "exp": 1708040400   // Expiration: Cuándo expira
}
```

---

## 3️⃣ CONTROLADOR DE AUTENTICACIÓN
**Archivo:** `src/modules/auth/auth.controller.ts`

```typescript
import { 
  Controller, 
  Post, 
  Body, 
  UseGuards,
  Get,
  Request
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * Controlador de Autenticación
 * 
 * Define los endpoints HTTP para autenticación
 */
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /api/auth/login
   * 
   * Endpoint público para iniciar sesión
   */
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  /**
   * POST /api/auth/logout
   * 
   * Endpoint para cerrar sesión (requiere estar autenticado)
   */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout() {
    return this.authService.logout();
  }

  /**
   * GET /api/auth/perfil
   * 
   * Obtiene información del usuario autenticado
   */
  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  async getPerfil(@Request() req) {
    return req.user;
  }

  /**
   * POST /api/auth/cambiar-password
   * 
   * Permite cambiar la contraseña del usuario autenticado
   */
  @Post('cambiar-password')
  @UseGuards(JwtAuthGuard)
  async cambiarPassword(
    @Request() req,
    @Body() cambiarPasswordDto: CambiarPasswordDto,
  ) {
    return this.authService.cambiarPassword(
      req.user.id,
      cambiarPasswordDto.password_actual,
      cambiarPasswordDto.password_nuevo,
    );
  }
}
```

**¿Cómo funcionan los endpoints?**

```
Cliente                    Backend
  │
  │ POST /api/auth/login
  │ { username, password }
  ├──────────────────────────────────►
  │                         1. Validar credenciales
  │                         2. Generar token JWT
  │◄──────────────────────────────────
  │ { access_token, user }
  │
  │ Guardar token en localStorage
  │
  │ GET /api/auth/perfil
  │ Headers: Authorization: Bearer eyJhbGc...
  ├──────────────────────────────────►
  │                         1. Validar token
  │                         2. Extraer usuario
  │◄──────────────────────────────────
  │ { id, username, rol }
```

---

## 4️⃣ DTOs (Data Transfer Objects)

### LoginDto
**Archivo:** `src/modules/auth/dto/login.dto.ts`

```typescript
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

/**
 * DTO para Login
 * 
 * Define y valida los datos que se reciben en el login
 */
export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'El username es requerido' })
  username: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  @MinLength(4, { message: 'La contraseña debe tener al menos 4 caracteres' })
  password: string;
}
```

**¿Qué hacen los decoradores?**
- `@IsString()`: Valida que sea texto
- `@IsNotEmpty()`: No puede estar vacío
- `@MinLength(4)`: Mínimo 4 caracteres

**Si el cliente envía datos inválidos:**
```json
// Request
{
  "username": "",
  "password": "123"
}

// Response (400 Bad Request)
{
  "statusCode": 400,
  "message": [
    "El username es requerido",
    "La contraseña debe tener al menos 4 caracteres"
  ],
  "error": "Bad Request"
}
```

### CambiarPasswordDto
**Archivo:** `src/modules/auth/dto/cambiar-password.dto.ts`

```typescript
import { IsString, IsNotEmpty, MinLength, Matches } from 'class-validator';

export class CambiarPasswordDto {
  @IsString()
  @IsNotEmpty()
  password_actual: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    { message: 'La contraseña debe contener al menos una mayúscula, una minúscula y un número' }
  )
  password_nuevo: string;
}
```

---

## 5️⃣ ESTRATEGIA JWT
**Archivo:** `src/modules/auth/strategies/jwt.strategy.ts`

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

/**
 * Estrategia JWT
 * 
 * Define CÓMO se valida un token JWT en cada request
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      // 1. De dónde extraer el token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      // 2. ¿Aceptar tokens expirados? NO
      ignoreExpiration: false,
      
      // 3. Clave secreta para validar firma
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  /**
   * Método validate
   * 
   * Se ejecuta DESPUÉS de que el token es válido
   * Aquí verificamos que el usuario existe y está activo
   */
  async validate(payload: any) {
    const { sub: userId } = payload;

    // Buscar y validar usuario
    const usuario = await this.authService.validateUser(userId);

    if (!usuario) {
      throw new UnauthorizedException('Token inválido');
    }

    // Retornar datos del usuario (se agregan a req.user)
    return {
      id: usuario.id,
      username: usuario.username,
      nombre: usuario.nombre,
      rol: usuario.rol,
    };
  }
}
```

**Flujo de validación:**
```
1. Request llega con header: Authorization: Bearer eyJhbGc...
2. PassportJS extrae el token
3. Verifica firma con JWT_SECRET
4. Si es válida, decodifica el payload
5. Llama a validate() con el payload
6. validate() busca el usuario en la BD
7. Si existe, retorna datos del usuario
8. Los datos se agregan a req.user
9. El controlador puede acceder a req.user
```

---

## 6️⃣ GUARDS (GUARDIAS)

### JwtAuthGuard
**Archivo:** `src/modules/auth/guards/jwt-auth.guard.ts`

```typescript
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

/**
 * Guard de Autenticación JWT
 * 
 * Protege rutas para que solo usuarios autenticados puedan acceder
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Llama a la validación JWT de Passport
    return super.canActivate(context);
  }
}
```

**Uso:**
```typescript
// Ruta protegida
@Get('datos-sensibles')
@UseGuards(JwtAuthGuard)  // ← Solo usuarios autenticados
async getDatosSensibles() {
  return { mensaje: 'Datos privados' };
}
```

### RolesGuard
**Archivo:** `src/modules/auth/guards/roles.guard.ts`

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Guard de Roles
 * 
 * Verifica que el usuario tenga el rol requerido
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Obtener roles requeridos del decorador @Roles()
    const rolesRequeridos = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Si no hay roles definidos, permitir acceso
    if (!rolesRequeridos) {
      return true;
    }

    // 2. Obtener usuario del request
    const { user } = context.switchToHttp().getRequest();

    // 3. Verificar si el usuario tiene alguno de los roles requeridos
    return rolesRequeridos.some((rol) => user.rol === rol);
  }
}
```

**Uso:**
```typescript
@Get('reportes')
@UseGuards(JwtAuthGuard, RolesGuard)  // ← Primero autenticar, luego verificar rol
@Roles('ADMIN')  // ← Solo admins
async getReportes() {
  return { mensaje: 'Reportes administrativos' };
}
```

---

## 7️⃣ DECORADORES PERSONALIZADOS

### Decorador @Roles()
**Archivo:** `src/modules/auth/decorators/roles.decorator.ts`

```typescript
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Decorador @Roles
 * 
 * Permite especificar qué roles pueden acceder a una ruta
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

### Decorador @CurrentUser()
**Archivo:** `src/modules/auth/decorators/current-user.decorator.ts`

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorador @CurrentUser
 * 
 * Permite obtener el usuario autenticado de forma más limpia
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

**Uso:**
```typescript
@Get('mi-perfil')
@UseGuards(JwtAuthGuard)
async getMiPerfil(@CurrentUser() user) {
  // user ya contiene los datos del usuario autenticado
  return {
    id: user.id,
    username: user.username,
    rol: user.rol
  };
}
```

---

## 8️⃣ CONFIGURACIÓN GLOBAL

### Habilitar ValidationPipe Global
**Archivo:** `src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades no definidas en el DTO
      forbidNonWhitelisted: true, // Lanza error si hay propiedades extra
      transform: true, // Transforma payloads a instancias de DTO
    }),
  );

  // Habilitar CORS
  app.enableCors({
    origin: 'http://localhost:5173', // URL del frontend
    credentials: true,
  });

  await app.listen(3000);
  console.log('🚀 Servidor corriendo en http://localhost:3000');
}
bootstrap();
```

---

## 9️⃣ EJEMPLO DE FLUJO COMPLETO

### Frontend (Vue 3):
```javascript
// 1. Login
const login = async (username, password) => {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  const data = await response.json();
  
  // 2. Guardar token
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('user', JSON.stringify(data.user));
};

// 3. Hacer request autenticado
const getReportes = async () => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:3000/api/reportes', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  return await response.json();
};
```

### Backend procesa:
```
1. POST /api/auth/login
   ↓
2. AuthController.login()
   ↓
3. AuthService.login()
   ↓
4. Busca usuario en BD
   ↓
5. Valida contraseña con bcrypt
   ↓
6. Genera token JWT
   ↓
7. Retorna { access_token, user }

---

1. GET /api/reportes
   Headers: Authorization: Bearer eyJ...
   ↓
2. JwtAuthGuard intercepta
   ↓
3. JwtStrategy valida token
   ↓
4. JwtStrategy.validate() busca usuario
   ↓
5. Si válido, agrega user a req.user
   ↓
6. RolesGuard verifica si user.rol === 'ADMIN'
   ↓
7. Si sí, permite acceso
   ↓
8. ReportesController.getReportes() se ejecuta
```

---

## 🔟 CREAR USUARIO ADMIN INICIAL

**Archivo:** `src/database/seeds/create-admin.seed.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Usuario } from '../../modules/usuarios/entities/usuario.entity';
import * as bcrypt from 'bcrypt';

async function createAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const usuarioRepository = app.get(getRepositoryToken(Usuario));

  // Verificar si ya existe un admin
  const adminExiste = await usuarioRepository.findOne({
    where: { username: 'admin' }
  });

  if (adminExiste) {
    console.log('❌ El usuario admin ya existe');
    await app.close();
    return;
  }

  // Crear usuario admin
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('admin123', salt);

  const admin = usuarioRepository.create({
    username: 'admin',
    password: passwordHash,
    nombre: 'Administrador',
    email: 'admin@parqueadero.com',
    rol: 'ADMIN',
    activo: true,
  });

  await usuarioRepository.save(admin);
  
  console.log('✅ Usuario admin creado exitosamente');
  console.log('   Username: admin');
  console.log('   Password: admin123');
  
  await app.close();
}

createAdmin();
```

**Ejecutar:**
```bash
npx ts-node src/database/seeds/create-admin.seed.ts
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] Instalar dependencias: jwt, passport, bcrypt
- [ ] Crear entidad Usuario
- [ ] Crear AuthModule, AuthService, AuthController
- [ ] Implementar JwtStrategy
- [ ] Crear JwtAuthGuard y RolesGuard
- [ ] Crear decoradores @Roles y @CurrentUser
- [ ] Configurar ValidationPipe global
- [ ] Crear usuario admin inicial
- [ ] Probar login con Postman/Insomnia
- [ ] Probar rutas protegidas

---

**Siguiente paso:** Implementar el módulo de Vehículos con registro de ingreso/salida.
