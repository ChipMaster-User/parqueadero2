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