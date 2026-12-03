import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { VentasController } from './ventas.controller';
import { VentasService } from './ventas.service';
import { Usuario } from '../usuarios/entities/usuario.entity';

describe('VentasController', () => {
  let controller: VentasController;

  const serviceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    anular: jest.fn(),
  };

  const admin = { user: { id: 1, rol: { nombre: 'ADMIN' } } as Usuario };
  const cajero = { user: { id: 2, rol: { nombre: 'CAJERO' } } as Usuario };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [VentasController],
      providers: [{ provide: VentasService, useValue: serviceMock }],
    }).compile();

    controller = module.get<VentasController>(VentasController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe registrar la venta con el usuario y rol del token', async () => {
    const dto = {
      idCliente: 1,
      detalles: [{ idProducto: 10, cantidad: 1 }],
      pagos: [{ metodo: 'EFECTIVO', monto: 50 }],
    };
    serviceMock.create.mockResolvedValue({ id: 100 });

    await controller.create(dto, cajero);

    expect(serviceMock.create).toHaveBeenCalledWith(dto, 2, 'CAJERO');
  });

  it('debe obtener una venta convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue({ id: 7 });

    await controller.findOne('7');

    expect(serviceMock.findOne).toHaveBeenCalledWith(7);
  });

  describe('anular (observación: validación para anular venta)', () => {
    it('debe permitir anular a un ADMIN', async () => {
      serviceMock.anular.mockResolvedValue({ id: 7, estado: 'ANULADA' });

      const resultado = await controller.anular('7', { motivo: 'Cliente devolvió' }, admin);

      expect(resultado.estado).toBe('ANULADA');
      expect(serviceMock.anular).toHaveBeenCalledWith(7, 1, 'Cliente devolvió');
    });

    it('debe lanzar ForbiddenException si un CAJERO intenta anular', () => {
      expect(() => controller.anular('7', { motivo: 'Cliente devolvió' }, cajero)).toThrow(
        ForbiddenException,
      );
      expect(serviceMock.anular).not.toHaveBeenCalled();
    });
  });
});