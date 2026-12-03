import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { VentasService } from './ventas.service';
import { Venta } from './entities/venta.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Producto } from '../productos/entities/producto.entity';
import { Promocion } from '../promociones/entities/promocion.entity';
import { createManagerMock, createRepositoryMock, fechaRelativa } from '../common/testing/mocks';

describe('VentasService', () => {
  let service: VentasService;

  const cliente = { id: 1, ciNit: '0', nombres: 'Sin', apellidos: 'Nombre' };
  const bombones = { id: 10, nombre: 'Bombones surtidos 200g', precio: 25, stock: 20 };
  const promo15 = { id: 1, idProducto: 10, nombre: 'Bombones del mes', porcentaje: 15 };

  const repositoryMock = createRepositoryMock();
  const managerMock = createManagerMock();
  // La transacción ejecuta el callback con el manager simulado
  const dataSourceMock = {
    transaction: jest.fn((callback: (m: typeof managerMock) => unknown) => callback(managerMock)),
  };

  // Configura qué devuelve manager.findOne según la entidad consultada
  function prepararConsultas(opciones: {
    cliente?: object | null;
    producto?: object | null;
    promocion?: object | null;
  }) {
    managerMock.findOne.mockImplementation((entidad: unknown) => {
      if (entidad === Cliente) return Promise.resolve(opciones.cliente ?? null);
      if (entidad === Producto) return Promise.resolve(opciones.producto ?? null);
      if (entidad === Promocion) return Promise.resolve(opciones.promocion ?? null);
      return Promise.resolve(null);
    });
  }

  // Devuelve lo que se guardó como venta (el findOne final se simula con eso)
  function ventaGuardada() {
    const llamada = managerMock.create.mock.calls.find((c) => c[0] === Venta);
    return llamada?.[1] as { total: number; descuento: number };
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    managerMock.save.mockImplementation((datos: unknown) =>
      Promise.resolve(Array.isArray(datos) ? datos : { id: 100, ...(datos as object) }),
    );
    repositoryMock.findOne.mockResolvedValue({ id: 100 });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VentasService,
        { provide: getRepositoryToken(Venta), useValue: repositoryMock },
        { provide: DataSource, useValue: dataSourceMock },
      ],
    }).compile();

    service = module.get<VentasService>(VentasService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe registrar una venta, descontar stock y calcular el cambio', async () => {
      prepararConsultas({ cliente, producto: { ...bombones } });

      const resultado = await service.create(
        {
          idCliente: 1,
          detalles: [{ idProducto: 10, cantidad: 2 }],
          pagos: [{ metodo: 'EFECTIVO', monto: 60 }],
        },
        5,
      );

      expect(ventaGuardada().total).toBe(50);
      expect(resultado.cambio).toBe(10);
      expect(managerMock.update).toHaveBeenCalledWith(Producto, 10, { stock: 18 });
    });

    it('debe aplicar sola la promoción vigente del producto', async () => {
      prepararConsultas({ cliente, producto: { ...bombones }, promocion: promo15 });

      await service.create(
        {
          idCliente: 1,
          detalles: [{ idProducto: 10, cantidad: 2 }],
          pagos: [{ metodo: 'QR', monto: 42.5 }],
        },
        5,
      );

      // 2 x 25 = 50; 15% = 7.50 de descuento; total 42.50
      const detalle = managerMock.create.mock.calls.find(
        (c) => (c[1] as { idProducto?: number }).idProducto === 10,
      )?.[1] as { descuento: number; subtotal: number };
      expect(detalle.descuento).toBe(7.5);
      expect(detalle.subtotal).toBe(42.5);
      expect(ventaGuardada().total).toBe(42.5);
    });

    it('debe aplicar el descuento manual si el usuario es ADMIN', async () => {
      prepararConsultas({ cliente, producto: { ...bombones } });

      await service.create(
        {
          idCliente: 1,
          detalles: [{ idProducto: 10, cantidad: 1 }],
          pagos: [{ metodo: 'QR', monto: 20 }],
          descuento: 5,
        },
        5,
        'ADMIN',
      );

      expect(ventaGuardada().descuento).toBe(5);
      expect(ventaGuardada().total).toBe(20);
    });

    it('debe lanzar ForbiddenException si un CAJERO intenta dar descuento manual', async () => {
      await expect(
        service.create(
          {
            idCliente: 1,
            detalles: [{ idProducto: 10, cantidad: 1 }],
            pagos: [{ metodo: 'EFECTIVO', monto: 50 }],
            descuento: 5,
          },
          6,
          'CAJERO',
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(dataSourceMock.transaction).not.toHaveBeenCalled();
    });

    it('debe lanzar BadRequestException si el descuento manual es mayor o igual al total', async () => {
      prepararConsultas({ cliente, producto: { ...bombones } });

      await expect(
        service.create(
          {
            idCliente: 1,
            detalles: [{ idProducto: 10, cantidad: 1 }],
            pagos: [{ metodo: 'EFECTIVO', monto: 50 }],
            descuento: 25,
          },
          5,
          'ADMIN',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe lanzar BadRequestException si no hay stock suficiente', async () => {
      prepararConsultas({ cliente, producto: { ...bombones, stock: 1 } });

      await expect(
        service.create(
          {
            idCliente: 1,
            detalles: [{ idProducto: 10, cantidad: 5 }],
            pagos: [{ metodo: 'EFECTIVO', monto: 200 }],
          },
          5,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe lanzar BadRequestException si el producto está vencido', async () => {
      prepararConsultas({
        cliente,
        producto: { ...bombones, fechaVencimiento: fechaRelativa(-1) },
      });

      await expect(
        service.create(
          {
            idCliente: 1,
            detalles: [{ idProducto: 10, cantidad: 1 }],
            pagos: [{ metodo: 'EFECTIVO', monto: 50 }],
          },
          5,
        ),
      ).rejects.toThrow('está vencido');
    });

    it('debe lanzar BadRequestException si el pago no cubre el total', async () => {
      prepararConsultas({ cliente, producto: { ...bombones } });

      await expect(
        service.create(
          {
            idCliente: 1,
            detalles: [{ idProducto: 10, cantidad: 2 }],
            pagos: [{ metodo: 'EFECTIVO', monto: 10 }],
          },
          5,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe lanzar NotFoundException si el cliente no existe', async () => {
      prepararConsultas({ cliente: null });

      await expect(
        service.create(
          {
            idCliente: 99,
            detalles: [{ idProducto: 10, cantidad: 1 }],
            pagos: [{ metodo: 'EFECTIVO', monto: 50 }],
          },
          5,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('anular', () => {
    it('debe anular la venta y devolver el stock', async () => {
      managerMock.findOne.mockResolvedValue({
        id: 7,
        estado: 'PAGADA',
        detalles: [{ idProducto: 10, cantidad: 3 }],
      });

      await service.anular(7, 5, 'Cliente devolvió los productos');

      expect(managerMock.increment).toHaveBeenCalledWith(Producto, { id: 10 }, 'stock', 3);
      expect(managerMock.update).toHaveBeenCalledWith(Venta, 7, { estado: 'ANULADA' });
    });

    it('debe lanzar BadRequestException si la venta ya está anulada', async () => {
      managerMock.findOne.mockResolvedValue({ id: 7, estado: 'ANULADA', detalles: [] });

      await expect(service.anular(7, 5, 'Otra vez')).rejects.toThrow(BadRequestException);
      expect(managerMock.increment).not.toHaveBeenCalled();
    });

    it('debe lanzar NotFoundException si la venta no existe', async () => {
      managerMock.findOne.mockResolvedValue(null);

      await expect(service.anular(99, 5, 'No existe')).rejects.toThrow(NotFoundException);
    });
  });
});