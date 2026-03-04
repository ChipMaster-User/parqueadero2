import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../../app.module';
import { Usuario, RolUsuario } from '../../modules/usuarios/entities/usuario.entity';

export async function createAdmin() {
  console.log('Iniciando seed de administrador...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const usuarioRepository = app.get(getRepositoryToken(Usuario));

  try {
    const username = 'admin';
    const passwordPlano = 'Admin2026!';
    const passwordHash = await bcrypt.hash(passwordPlano, 10);

    let admin = await usuarioRepository.findOne({ where: { username } });

    if (!admin) {
      admin = usuarioRepository.create({
        username,
        password: passwordHash,
        nombre: 'Administrador del Sistema',
        email: 'admin@parqueadero.com',
        rol: RolUsuario.ADMIN,
        activo: true,
      });
      await usuarioRepository.save(admin);
      console.log('Administrador creado.');
    } else {
      admin.password = passwordHash;
      admin.nombre = 'Administrador del Sistema';
      admin.email = 'admin@parqueadero.com';
      admin.rol = RolUsuario.ADMIN;
      admin.activo = true;
      await usuarioRepository.save(admin);
      console.log('Administrador actualizado.');
    }

    console.log('Credenciales admin:');
    console.log('  usuario: admin');
    console.log('  password: Admin2026!');
  } catch (error) {
    console.error('Error en seed admin:', error);
    throw error;
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  createAdmin();
}
