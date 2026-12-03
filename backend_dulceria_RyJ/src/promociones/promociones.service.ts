import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { CreatePromocionDto } from './dto/create-promocion.dto';
import { UpdatePromocionDto } from './dto/update-promocion.dto';
import { Promocion } from './entities/promocion.entity';
import { Producto } from '../productos/entities/producto.entity';

// Fecha de hoy en formato AAAA-MM-DD (hora local, no UTC)
export const hoy = () => {
  const h = new Date();
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
};

@Injectable()
export class PromocionesService {
  constructor(
    @InjectRepository(Promocion) private promocionesRepository: Repository<Promocion>,
  ) {}

  // Reglas: el producto existe, fin >= inicio, y no se cruza con otra promoción activa del producto
  private async validar(datos: Partial<Promocion>, idActual?: number) {
    const producto = await this.promocionesRepository.manager.findOneBy(Producto, {
      id: datos.idProducto,
    });
    if (!producto) throw new NotFoundException(`El producto con id ${datos.idProducto} no existe`);

    if (datos.fechaFin! < datos.fechaInicio!) {
      throw new BadRequestException('La fecha de fin no puede ser anterior a la fecha de inicio');
    }

    if (datos.activa !== false) {
      const cruce = await this.promocionesRepository.findOne({
        where: {
          idProducto: datos.idProducto,
          activa: true,
          fechaInicio: LessThanOrEqual(datos.fechaFin!),
          fechaFin: MoreThanOrEqual(datos.fechaInicio!),
          ...(idActual ? { id: Not(idActual) } : {}),
        },
      });
      if (cruce) {
        throw new ConflictException(
          `"${producto.nombre}" ya tiene la promoción "${cruce.nombre}" en esas fechas`,
        );
      }
    }
  }

    // La fecha de inicio no puede ser una fecha pasada
  private validarInicio(fechaInicio: string) {
    if (fechaInicio.slice(0, 10) < hoy()) {
      throw new BadRequestException('La fecha de inicio no puede ser una fecha pasada');
    }
  }

  async create(createPromocionDto: CreatePromocionDto): Promise<Promocion> {
    this.validarInicio(createPromocionDto.fechaInicio);
    await this.validar(createPromocionDto);
    const promocion = this.promocionesRepository.create(createPromocionDto);
    const nueva = await this.promocionesRepository.save(promocion);
    return this.findOne(nueva.id);
  }

  async findAll(): Promise<Promocion[]> {
    return this.promocionesRepository.find({
      relations: { producto: true },
      order: { fechaInicio: 'DESC' },
    });
  }

  // Promociones que se aplican HOY (las usa el punto de venta)
  async findVigentes(): Promise<Promocion[]> {
    return this.promocionesRepository.find({
      where: {
        activa: true,
        fechaInicio: LessThanOrEqual(hoy()),
        fechaFin: MoreThanOrEqual(hoy()),
      },
      relations: { producto: true },
    });
  }

  async findOne(id: number): Promise<Promocion> {
    const promocion = await this.promocionesRepository.findOne({
      where: { id },
      relations: { producto: true },
    });
    if (!promocion) throw new NotFoundException(`La promoción con id ${id} no existe`);
    return promocion;
  }

  async update(id: number, updatePromocionDto: UpdatePromocionDto): Promise<Promocion> {
    const actual = await this.findOne(id);
    // Solo se valida si se cambia la fecha (una promoción que ya empezó se puede seguir editando)
    if (updatePromocionDto.fechaInicio && updatePromocionDto.fechaInicio !== actual.fechaInicio) {
      this.validarInicio(updatePromocionDto.fechaInicio);
    }
    await this.validar({ ...actual, ...updatePromocionDto }, id);
    await this.promocionesRepository.update(id, updatePromocionDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<Promocion> {
    const promocion = await this.findOne(id);
    return this.promocionesRepository.softRemove(promocion);
  }
}