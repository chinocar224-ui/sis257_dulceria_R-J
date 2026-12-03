import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { ProductosService } from './productos.service';
import { Producto } from './entities/producto.entity';
import { DetalleVenta } from '../ventas/entities/detalle-venta.entity';
import { MovimientoInventario } from '../movimientos-inventario/entities/movimiento-inventario.entity';
import { createRepositoryMock, fechaRelativa } from '../common/testing/mocks';

describe('ProductosService', () => {
  let service: ProductosService;

  const producto = {
    id: 1,
    idCategoria: 1,
    codigo: 'CHOC-001',
    nombre: 'Chocolate Para Ti 30g',
    precio: 5,
    stock: 50,
    fechaVencimiento: fechaRelativa(60),
  };
  const dtoNuevo = {
    idCategoria: 1,
    codigo: 'CHOC-001',
    nombre: 'Chocolate Para Ti 30g',
    precio: 5,
    stock: 50,
    fechaVencimiento: fechaRelativa(60),
  };

  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductosService, { provide: getRepositoryToken(Producto), useValue: repositoryMock }],
    }).compile();

    service = module.get<ProductosService>(ProductosService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear un producto nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(producto);
      repositoryMock.findOne.mockResolvedValue(producto);

      const resultado = await service.create(dtoNuevo);

      expect(resultado).toEqual(producto);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el código ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(producto);

      await expect(service.create(dtoNuevo)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });

    it('debe lanzar BadRequestException si la fecha de vencimiento ya pasó', async () => {
      await expect(
        service.create({ ...dtoNuevo, fechaVencimiento: fechaRelativa(-1) }),
      ).rejects.toThrow(BadRequestException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findVigentes', () => {
    it('debe consultar solo productos sin vencimiento o que vencen desde hoy', async () => {
      repositoryMock.find.mockResolvedValue([producto]);

      const resultado = await service.findVigentes();

      expect(resultado).toEqual([producto]);
      const opciones = repositoryMock.find.mock.calls[0][0];
      expect(opciones.where).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('debe retornar un producto por su id', async () => {
      repositoryMock.findOne.mockResolvedValue(producto);

      const resultado = await service.findOne(1);

      expect(resultado).toEqual(producto);
    });

    it('debe lanzar NotFoundException si el producto no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove (observación: no eliminar productos con ventas o compras)', () => {
    it('debe eliminar un producto sin ventas ni movimientos', async () => {
      repositoryMock.findOne.mockResolvedValue(producto);
      repositoryMock.manager.count.mockResolvedValue(0);
      repositoryMock.softRemove.mockResolvedValue(producto);

      const resultado = await service.remove(1);

      expect(resultado).toEqual(producto);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(producto);
    });

    it('debe lanzar ConflictException si el producto tiene ventas registradas', async () => {
      repositoryMock.findOne.mockResolvedValue(producto);
      repositoryMock.manager.count.mockResolvedValueOnce(3);

      await expect(service.remove(1)).rejects.toThrow(ConflictException);
      expect(repositoryMock.manager.count).toHaveBeenCalledWith(DetalleVenta, {
        where: { idProducto: 1 },
      });
      expect(repositoryMock.softRemove).not.toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el producto tiene movimientos de inventario', async () => {
      repositoryMock.findOne.mockResolvedValue(producto);
      repositoryMock.manager.count.mockResolvedValueOnce(0).mockResolvedValueOnce(2);

      await expect(service.remove(1)).rejects.toThrow(ConflictException);
      expect(repositoryMock.manager.count).toHaveBeenCalledWith(MovimientoInventario, {
        where: { idProducto: 1 },
      });
      expect(repositoryMock.softRemove).not.toHaveBeenCalled();
    });
  });
});