import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Cliente, TipoCliente } from './entities/cliente.entity';
import { Usuario, RolUsuario } from '../usuarios/entities/usuario.entity';
import { Vehiculo, TipoVehiculo } from '../vehiculos/entities/vehiculo.entity';
import { Suscripcion, EstadoSuscripcion, TipoSuscripcion } from './entities/suscripcion.entity';
import { CreateClientePublicoDto } from './dto/create-cliente-publico.dto';
import { CreateClienteAdminDto } from './dto/create-cliente-admin.dto';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,
    @InjectRepository(Suscripcion)
    private readonly suscripcionRepository: Repository<Suscripcion>,
  ) {}

  async findAll() {
    return this.clienteRepository.find({ order: { id: 'DESC' } });
  }

  async createPublic(dto: CreateClientePublicoDto) {
    const identificacion = dto.identificacion.trim();
    const username = dto.usuario.trim();
    const placa = dto.placa.trim().toUpperCase();

    const existeCliente = await this.clienteRepository.findOne({
      where: { identificacion },
    });
    if (existeCliente) {
      throw new BadRequestException('La identificación ya existe');
    }

    const existeUser = await this.usuarioRepository.findOne({
      where: { username },
    });
    if (existeUser) {
      throw new BadRequestException('El usuario ya existe');
    }

    const existePlaca = await this.vehiculoRepository.findOne({
      where: { placa },
    });
    if (existePlaca) {
      throw new BadRequestException('La placa ya está registrada');
    }

    const cliente = this.clienteRepository.create({
      nombre: dto.nombre,
      identificacion,
      telefono: dto.telefono,
      email: dto.email,
      direccion: dto.direccion,
      tipo_cliente: dto.tipo_cliente,
      activo: true,
    });
    const clienteSaved = await this.clienteRepository.save(cliente);

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);
    const usuario = this.usuarioRepository.create({
      username,
      password: passwordHash,
      nombre: dto.nombre,
      email: dto.email,
      rol: RolUsuario.CLIENTE,
      activo: true,
      cliente_id: clienteSaved.id,
    });
    await this.usuarioRepository.save(usuario);

    const vehiculo = this.vehiculoRepository.create({
      placa,
      tipo_vehiculo: dto.tipo_vehiculo as unknown as TipoVehiculo,
      marca: 'N/A',
      modelo: 'N/A',
      color: 'N/A',
      cliente_id: clienteSaved.id,
    });
    await this.vehiculoRepository.save(vehiculo);

    await this.maybeCreateSuscripcion(clienteSaved.id, placa, dto.tipo_cliente);

    return {
      message: 'Registro creado correctamente',
      cliente_id: clienteSaved.id,
      usuario: username,
      placa,
    };
  }

  async createAdmin(dto: CreateClienteAdminDto) {
    const identificacion = dto.identificacion.trim();
    const username = dto.usuario?.trim();
    const placa = dto.placa?.trim().toUpperCase();

    const existeCliente = await this.clienteRepository.findOne({
      where: { identificacion },
    });
    if (existeCliente) {
      throw new BadRequestException('La identificación ya existe');
    }

    if (username) {
      const existeUser = await this.usuarioRepository.findOne({
        where: { username },
      });
      if (existeUser) {
        throw new BadRequestException('El usuario ya existe');
      }
    }

    if (placa) {
      const existePlaca = await this.vehiculoRepository.findOne({
        where: { placa },
      });
      if (existePlaca) {
        throw new BadRequestException('La placa ya está registrada');
      }
    }

    const cliente = this.clienteRepository.create({
      nombre: dto.nombre,
      identificacion,
      telefono: dto.telefono,
      email: dto.email,
      direccion: dto.direccion,
      tipo_cliente: dto.tipo_cliente,
      activo: true,
    });
    const clienteSaved = await this.clienteRepository.save(cliente);

    if (username && dto.password) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(dto.password, salt);
      const usuario = this.usuarioRepository.create({
        username,
        password: passwordHash,
        nombre: dto.nombre,
        email: dto.email,
        rol: RolUsuario.CLIENTE,
        activo: true,
        cliente_id: clienteSaved.id,
      });
      await this.usuarioRepository.save(usuario);
    }

    if (placa && dto.tipo_vehiculo) {
      const vehiculo = this.vehiculoRepository.create({
        placa,
        tipo_vehiculo: dto.tipo_vehiculo as unknown as TipoVehiculo,
        marca: 'N/A',
        modelo: 'N/A',
        color: 'N/A',
        cliente_id: clienteSaved.id,
      });
      await this.vehiculoRepository.save(vehiculo);
      await this.maybeCreateSuscripcion(clienteSaved.id, placa, dto.tipo_cliente);
    }

    return {
      message: 'Cliente creado correctamente',
      cliente_id: clienteSaved.id,
    };
  }

  private async maybeCreateSuscripcion(
    clienteId: number,
    placa: string,
    tipoCliente: TipoCliente,
  ) {
    if (tipoCliente === TipoCliente.OCASIONAL) return;

    const hoy = new Date();
    const dias = tipoCliente === TipoCliente.MENSUAL ? 30 : 15;
    const fin = new Date(hoy.getTime() + dias * 24 * 60 * 60 * 1000);

    const suscripcion = this.suscripcionRepository.create({
      cliente_id: clienteId,
      tipo: tipoCliente === TipoCliente.MENSUAL ? TipoSuscripcion.MENSUAL : TipoSuscripcion.QUINCENAL,
      fecha_inicio: hoy,
      fecha_fin: fin,
      monto: 0,
      estado: EstadoSuscripcion.ACTIVA,
      placa_vehiculo: placa,
    });
    await this.suscripcionRepository.save(suscripcion);
  }
}
