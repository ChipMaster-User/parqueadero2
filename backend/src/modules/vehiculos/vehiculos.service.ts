import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Vehiculo, TipoVehiculo } from './entities/vehiculo.entity';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';

@Injectable()
export class VehiculosService {
  constructor(
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepository: Repository<Vehiculo>,
  ) {}

  /**
   * Crear un nuevo vehículo
   */
  async create(createVehiculoDto: CreateVehiculoDto) {
    const placaUpperCase = createVehiculoDto.placa.toUpperCase();

    // Verificar si ya existe
    const existente = await this.vehiculoRepository.findOne({
      where: { placa: placaUpperCase }
    });

    if (existente) {
      throw new ConflictException(`Ya existe un vehículo con la placa ${placaUpperCase}`);
    }

    const vehiculo = this.vehiculoRepository.create({
      placa: placaUpperCase,
      tipo_vehiculo: createVehiculoDto.tipo as TipoVehiculo,  // ✅ Mapear 'tipo' a 'tipo_vehiculo'
      marca: createVehiculoDto.marca || 'N/A',
      modelo: createVehiculoDto.modelo || 'N/A',
      color: createVehiculoDto.color || 'N/A',
    });

    return this.vehiculoRepository.save(vehiculo);
  }

  /**
   * Obtener todos los vehículos con filtros
   */
  async findAll(filtros?: any) {
    const query: any = {};

    if (filtros?.placa) {
      query.placa = Like(`%${filtros.placa}%`);
    }

    if (filtros?.tipo) {
      // Mapear 'tipo' a 'tipo_vehiculo' en el filtro
      query.tipo_vehiculo = filtros.tipo;
    }

    return this.vehiculoRepository.find({
      where: query,
      order: { id: 'DESC' }
    });
  }

  /**
   * Obtener un vehículo por ID
   */
  async findOne(id: number) {
    const vehiculo = await this.vehiculoRepository.findOne({
      where: { id }
    });

    if (!vehiculo) {
      throw new NotFoundException(`Vehículo con ID ${id} no encontrado`);
    }

    return vehiculo;
  }

  /**
   * Obtener un vehículo por placa
   */
  async findByPlaca(placa: string) {
    const vehiculo = await this.vehiculoRepository.findOne({
      where: { placa: placa.toUpperCase() }
    });

    if (!vehiculo) {
      throw new NotFoundException(`Vehículo con placa ${placa} no encontrado`);
    }

    return vehiculo;
  }

  /**
   * Actualizar un vehículo
   */
  async update(id: number, updateVehiculoDto: UpdateVehiculoDto) {
    const vehiculo = await this.findOne(id);

    if (updateVehiculoDto.placa) {
      vehiculo.placa = updateVehiculoDto.placa.toUpperCase();
    }
    
    if (updateVehiculoDto.tipo) {
      vehiculo.tipo_vehiculo = updateVehiculoDto.tipo as TipoVehiculo;  // ✅ Mapear 'tipo' a 'tipo_vehiculo'
    }
    
    if (updateVehiculoDto.marca) {
      vehiculo.marca = updateVehiculoDto.marca;
    }
    
    if (updateVehiculoDto.modelo) {
      vehiculo.modelo = updateVehiculoDto.modelo;
    }
    
    if (updateVehiculoDto.color) {
      vehiculo.color = updateVehiculoDto.color;
    }

    return this.vehiculoRepository.save(vehiculo);
  }

  /**
   * Eliminar un vehículo
   */
  async remove(id: number) {
    const vehiculo = await this.findOne(id);
    await this.vehiculoRepository.remove(vehiculo);
    return { mensaje: 'Vehículo eliminado exitosamente' };
  }

  /**
   * Buscar o crear vehículo (método auxiliar para registros)
   */
  async buscarOCrear(dto: any) {
    const placaUpperCase = dto.placa.toUpperCase();

    let vehiculo = await this.vehiculoRepository.findOne({
      where: { placa: placaUpperCase }
    });

    if (!vehiculo) {
      const nuevo = this.vehiculoRepository.create({
        placa: placaUpperCase,
        tipo_vehiculo: dto.tipo_vehiculo as TipoVehiculo,
        marca: dto.marca || 'N/A',
        modelo: dto.modelo || 'N/A',
        color: dto.color || 'N/A',
      });
      vehiculo = await this.vehiculoRepository.save(nuevo);
    }

    return vehiculo;
  }
}