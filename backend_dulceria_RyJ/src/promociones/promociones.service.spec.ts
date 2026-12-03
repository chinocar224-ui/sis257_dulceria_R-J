import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PromocionesService } from './promociones.service';
import { Promocion } from './entities/promocion.entity';
import { createRepositoryMock, fechaRelativa } from '../common/testing/mocks';

describe('PromocionesService', () => {
  let service: PromocionesService;

  const producto = { id: 1, nombre: 'Bombones surtidos 200g', precio: 25 };
  const dto = {
    idProducto: 1,
    nombre: 'Bombones del mes',
    porcentaje: 15,
    fechaInicio: fechaRelativa(0),
    fechaFin: fechaRelativa(30),
  };
  const promocion = { id: 1, ...dto, activa: true, producto };

  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromocionesService,
        { provide: getRepositoryToken(Promocion), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<PromocionesService>(PromocionesService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear una promoción', async () => {
      repositoryMock.manager.findOneBy.mockResolvedValue(producto);
      repositoryMock.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(promocion);
      repositoryMock.create.mockReturnValue(dto);
      repositoryMock.save.mockResolvedValue(promocion);

      const resultado = await service.create(dto);

      expect(resultado).toEqual(promocion);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar BadRequestException si la fecha de inicio ya pasó', async () => {
      await expect(service.create({ ...dto, fechaInicio: fechaRelativa(-1) })).rejects.toThrow(
        BadRequestException,
      );
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });

    it('debe lanzar BadRequestException si la fecha de fin es antes del inicio', async () => {
      repositoryMock.manager.findOneBy.mockResolvedValue(producto);

      await expect(
        service.create({ ...dto, fechaInicio: fechaRelativa(10), fechaFin: fechaRelativa(5) }),
      ).rejects.toThrow(BadRequestException);
    });

    it('debe lanzar NotFoundException si el producto no existe', async () => {
      repositoryMock.manager.findOneBy.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });

    it('debe lanzar ConflictException si ya hay otra promoción activa en esas fechas', async () => {
      repositoryMock.manager.findOneBy.mockResolvedValue(producto);
      repositoryMock.findOne.mockResolvedValue({ id: 2, nombre: 'Otra promo' });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findVigentes', () => {
    it('debe retornar las promociones vigentes de hoy', async () => {
      repositoryMock.find.mockResolvedValue([promocion]);

      const resultado = await service.findVigentes();

      expect(resultado).toEqual([promocion]);
      expect(repositoryMock.find.mock.calls[0][0].where.activa).toBe(true);
    });
  });

  describe('update', () => {
    it('debe permitir cambiar el porcentaje de una promoción que ya empezó', async () => {
      const yaEmpezo = { ...promocion, fechaInicio: fechaRelativa(-5) };
      repositoryMock.findOne
        .mockResolvedValueOnce(yaEmpezo) // findOne(id)
        .mockResolvedValueOnce(null) // sin cruce de fechas
        .mockResolvedValueOnce({ ...yaEmpezo, porcentaje: 20 }); // findOne final
      repositoryMock.manager.findOneBy.mockResolvedValue(producto);

      const resultado = await service.update(1, { porcentaje: 20 });

      expect(resultado.porcentaje).toBe(20);
      expect(repositoryMock.update).toHaveBeenCalledWith(1, { porcentaje: 20 });
    });

    it('debe lanzar NotFoundException si la promoción no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);

      await expect(service.update(99, { porcentaje: 20 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar una promoción', async () => {
      repositoryMock.findOne.mockResolvedValue(promocion);
      repositoryMock.softRemove.mockResolvedValue(promocion);

      const resultado = await service.remove(1);

      expect(resultado).toEqual(promocion);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(promocion);
    });
  });
});