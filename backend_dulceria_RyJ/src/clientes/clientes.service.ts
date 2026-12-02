import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { Cliente } from './entities/cliente.entity';

@Injectable()
export class ClientesService {
  constructor(@InjectRepository(Cliente) private clientesRepository: Repository<Cliente>) {}

  async create(createClienteDto: CreateClienteDto): Promise<Cliente> {
    let cliente = await this.clientesRepository.findOneBy({ ciNit: createClienteDto.ciNit });
    if (cliente) throw new ConflictException('Ya existe un cliente con ese CI/NIT');

    cliente = new Cliente();
    Object.assign(cliente, createClienteDto);
    return this.clientesRepository.save(cliente);
  }

  async findAll(): Promise<Cliente[]> {
    return this.clientesRepository.find({
      relations: { direcciones: true },
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });
  }
  // Búsqueda paginada: el punto de venta ya no trae todos los clientes
  async buscar(query: PaginationQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const qb = this.clientesRepository.createQueryBuilder('clientes');

    if (search && search.trim() !== '') {
      const texto = `%${search.trim()}%`;
      qb.andWhere(
        new Brackets((subQb) => {
          subQb
            .where('clientes.ciNit ILIKE :texto', { texto })
            .orWhere('clientes.nombres ILIKE :texto', { texto })
            .orWhere('clientes.apellidos ILIKE :texto', { texto })
            .orWhere("CONCAT(clientes.nombres, ' ', clientes.apellidos) ILIKE :texto", { texto });
        }),
      );
    }

    const [data, total] = await qb
      .orderBy('clientes.apellidos', 'ASC')
      .addOrderBy('clientes.nombres', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
  async findOne(id: number): Promise<Cliente> {
    const cliente = await this.clientesRepository.findOne({
      where: { id },
      relations: { direcciones: true },
    });
    if (!cliente) throw new NotFoundException(`El cliente con id ${id} no existe`);
    return cliente;
  }

  async update(id: number, updateClienteDto: UpdateClienteDto): Promise<Cliente> {
    await this.findOne(id);
    await this.clientesRepository.update(id, updateClienteDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<Cliente> {
    const cliente = await this.findOne(id);
    return this.clientesRepository.softRemove(cliente);
  }
}