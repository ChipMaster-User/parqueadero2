import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../../app.module';
import { Cliente, TipoCliente } from '../../modules/clientes/entities/cliente.entity';
import { Usuario, RolUsuario } from '../../modules/usuarios/entities/usuario.entity';
import { Vehiculo, TipoVehiculo } from '../../modules/vehiculos/entities/vehiculo.entity';
import {
  Suscripcion,
  EstadoSuscripcion,
  TipoSuscripcion,
} from '../../modules/clientes/entities/suscripcion.entity';
import { Registro } from '../../modules/vehiculos/entities/registro-vehiculo.entity';
import { Configuracion } from '../../modules/configuracion/entities/configuracion.entity';

type DemoCliente = {
  nombre: string;
  identificacion: string;
  telefono: string;
  email: string;
  direccion: string;
  username: string;
  password: string;
  placa: string;
  tipo_vehiculo: TipoVehiculo;
  tipo_cliente: TipoCliente;
  ticket_sugerido: string;
  puesto_sugerido: string;
  valor_pagado: number;
};

const DEMO_CLIENTES: DemoCliente[] = [
  {
    nombre: 'Cliente General Moto',
    identificacion: 'CC-1001001001',
    telefono: '3001112233',
    email: 'cliente.general@parqueadero.com',
    direccion: 'Calle 10 #20-30',
    username: 'cliente_moto',
    password: 'Cliente2026!',
    placa: 'JEN991',
    tipo_vehiculo: TipoVehiculo.MOTO,
    tipo_cliente: TipoCliente.OCASIONAL,
    ticket_sugerido: 'T-900001',
    puesto_sugerido: 'M-20',
    valor_pagado: 2000,
  },
  {
    nombre: 'Cliente Preferencial',
    identificacion: 'CC-2002002002',
    telefono: '3004445566',
    email: 'cliente.preferencial@parqueadero.com',
    direccion: 'Calle 50 #60-70',
    username: 'cliente_pref',
    password: 'Cliente2026!',
    placa: 'WJY488',
    tipo_vehiculo: TipoVehiculo.MOTO,
    tipo_cliente: TipoCliente.MENSUAL,
    ticket_sugerido: 'T-900002',
    puesto_sugerido: 'M-07',
    valor_pagado: 1900,
  },
];

function normalizarPlaca(placa: string) {
  return placa.trim().toUpperCase();
}

function fechaDemoEntradaSalida() {
  const entrada = new Date();
  entrada.setDate(entrada.getDate() - 1);
  entrada.setHours(18, 0, 0, 0);

  const salida = new Date(entrada);
  salida.setHours(19, 0, 0, 0);

  return { entrada, salida };
}

async function asegurarConfiguracion(configRepo: any) {
  const defaults = {
    nombre_parqueadero: process.env.NOMBRE_PARQUEADERO || 'Parqueadero El Seguro',
    nit: process.env.NIT_EMPRESA || '900123456-7',
    direccion: process.env.DIRECCION || 'Calle 123 #45-67',
    telefono: process.env.TELEFONO || '+57 300 1234567',
    email: process.env.EMAIL || 'info@parqueadero.com',
    moneda: 'COP',
    imprimir_logo_ticket: true,
  };

  let config = await configRepo.findOne({ where: {}, order: { id: 'DESC' } });
  if (!config) {
    config = configRepo.create(defaults);
    await configRepo.save(config);
    return;
  }

  let changed = false;
  for (const [key, value] of Object.entries(defaults)) {
    if (config[key] == null || config[key] === '') {
      config[key] = value;
      changed = true;
    }
  }

  if (changed) {
    await configRepo.save(config);
  }
}

async function asegurarCliente(clienteRepo: any, data: DemoCliente) {
  let cliente = await clienteRepo.findOne({
    where: { identificacion: data.identificacion },
  });

  if (!cliente) {
    cliente = clienteRepo.create({
      nombre: data.nombre,
      identificacion: data.identificacion,
      telefono: data.telefono,
      email: data.email,
      direccion: data.direccion,
      tipo_cliente: data.tipo_cliente,
      activo: true,
    });
    return clienteRepo.save(cliente);
  }

  cliente.nombre = data.nombre;
  cliente.telefono = data.telefono;
  cliente.email = data.email;
  cliente.direccion = data.direccion;
  cliente.tipo_cliente = data.tipo_cliente;
  cliente.activo = true;
  return clienteRepo.save(cliente);
}

async function asegurarUsuario(usuarioRepo: any, cliente: Cliente, data: DemoCliente) {
  const username = data.username.trim();
  let usuario = await usuarioRepo.findOne({ where: { username } });

  const hash = await bcrypt.hash(data.password, 10);

  if (!usuario) {
    usuario = usuarioRepo.create({
      username,
      password: hash,
      nombre: data.nombre,
      email: data.email,
      rol: RolUsuario.CLIENTE,
      activo: true,
      cliente_id: cliente.id,
    });
    return usuarioRepo.save(usuario);
  }

  usuario.password = hash;
  usuario.nombre = data.nombre;
  usuario.email = data.email;
  usuario.rol = RolUsuario.CLIENTE;
  usuario.activo = true;
  usuario.cliente_id = cliente.id;
  return usuarioRepo.save(usuario);
}

async function asegurarVehiculo(vehiculoRepo: any, cliente: Cliente, data: DemoCliente) {
  const placa = normalizarPlaca(data.placa);
  let vehiculo = await vehiculoRepo.findOne({ where: { placa } });

  if (!vehiculo) {
    vehiculo = vehiculoRepo.create({
      placa,
      tipo_vehiculo: data.tipo_vehiculo,
      marca: 'N/A',
      modelo: 'N/A',
      color: 'N/A',
      cliente_id: cliente.id,
    });
    return vehiculoRepo.save(vehiculo);
  }

  vehiculo.tipo_vehiculo = data.tipo_vehiculo;
  vehiculo.cliente_id = cliente.id;
  if (!vehiculo.marca) vehiculo.marca = 'N/A';
  if (!vehiculo.modelo) vehiculo.modelo = 'N/A';
  if (!vehiculo.color) vehiculo.color = 'N/A';
  return vehiculoRepo.save(vehiculo);
}

async function asegurarSuscripcion(suscripcionRepo: any, cliente: Cliente, data: DemoCliente) {
  if (data.tipo_cliente === TipoCliente.OCASIONAL) {
    return;
  }

  const placa = normalizarPlaca(data.placa);
  const existente = await suscripcionRepo.findOne({
    where: { placa_vehiculo: placa },
    order: { fecha_fin: 'DESC' },
  });

  const inicio = new Date();
  inicio.setDate(inicio.getDate() - 1);
  const fin = new Date(inicio);
  fin.setDate(fin.getDate() + (data.tipo_cliente === TipoCliente.MENSUAL ? 30 : 15));

  if (!existente) {
    const nueva = suscripcionRepo.create({
      cliente_id: cliente.id,
      tipo: data.tipo_cliente === TipoCliente.MENSUAL ? TipoSuscripcion.MENSUAL : TipoSuscripcion.QUINCENAL,
      fecha_inicio: inicio,
      fecha_fin: fin,
      monto: 0,
      estado: EstadoSuscripcion.ACTIVA,
      placa_vehiculo: placa,
    });
    await suscripcionRepo.save(nueva);
    return;
  }

  existente.cliente_id = cliente.id;
  existente.tipo =
    data.tipo_cliente === TipoCliente.MENSUAL ? TipoSuscripcion.MENSUAL : TipoSuscripcion.QUINCENAL;
  existente.fecha_inicio = inicio;
  existente.fecha_fin = fin;
  existente.estado = EstadoSuscripcion.ACTIVA;
  existente.placa_vehiculo = placa;
  await suscripcionRepo.save(existente);
}

async function asegurarRegistroDemo(registroRepo: any, vehiculo: Vehiculo, data: DemoCliente) {
  const porTicket = await registroRepo.findOne({ where: { ticket_numero: data.ticket_sugerido } });
  if (porTicket) {
    return porTicket;
  }

  const registroVehiculo = await registroRepo.findOne({
    where: { vehiculo: { id: vehiculo.id } },
    order: { id: 'DESC' },
    relations: ['vehiculo'],
  });

  if (registroVehiculo) {
    return registroVehiculo;
  }

  const { entrada, salida } = fechaDemoEntradaSalida();

  const registro = registroRepo.create({
    vehiculo,
    ticket_numero: data.ticket_sugerido,
    puesto_numero: data.puesto_sugerido,
    fecha_entrada: entrada,
    fecha_salida: salida,
    valor_pagado: data.valor_pagado,
    observaciones:
      data.tipo_cliente === TipoCliente.OCASIONAL
        ? 'Demo cliente ocasional'
        : 'Demo cliente preferencial con descuento',
  });

  return registroRepo.save(registro);
}

export async function createDemoClientes() {
  console.log('Iniciando seed de clientes demo...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const clienteRepo = app.get(getRepositoryToken(Cliente));
  const usuarioRepo = app.get(getRepositoryToken(Usuario));
  const vehiculoRepo = app.get(getRepositoryToken(Vehiculo));
  const suscripcionRepo = app.get(getRepositoryToken(Suscripcion));
  const registroRepo = app.get(getRepositoryToken(Registro));
  const configRepo = app.get(getRepositoryToken(Configuracion));

  try {
    await asegurarConfiguracion(configRepo);

    const resultado: Array<{
      username: string;
      password: string;
      placa: string;
      ticket: string;
      preferencial: string;
    }> = [];

    for (const data of DEMO_CLIENTES) {
      const cliente = await asegurarCliente(clienteRepo, data);
      await asegurarUsuario(usuarioRepo, cliente, data);
      const vehiculo = await asegurarVehiculo(vehiculoRepo, cliente, data);
      await asegurarSuscripcion(suscripcionRepo, cliente, data);
      const registro = await asegurarRegistroDemo(registroRepo, vehiculo, data);

      resultado.push({
        username: data.username,
        password: data.password,
        placa: normalizarPlaca(data.placa),
        ticket: registro.ticket_numero,
        preferencial: data.tipo_cliente === TipoCliente.OCASIONAL ? 'NO' : 'SI',
      });
    }

    console.log('Seed de clientes demo completado.');
    console.table(resultado);
  } catch (error) {
    console.error('Error creando clientes demo:', error);
    throw error;
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  createDemoClientes();
}
