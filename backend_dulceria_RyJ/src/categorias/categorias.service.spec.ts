import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoriasService } from './categorias.service';
import { Categoria } from './entities/categoria.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('CategoriasService', () => {
  let service: CategoriasService;

  const categoria = { id: 1, nombre: 'Chocolates', descripcion: 'Barras y bombones' };

  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriasService,
        { provide: getRepositoryToken(Categoria), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<CategoriasService>(CategoriasService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear una categoría nueva', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(categoria);

      const resultado = await service.create({
        nombre: 'Chocolates',
        descripcion: 'Barras y bombones',
      });

      expect(resultado).toEqual(categoria);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si la categoría ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(categoria);

      await expect(
        service.create({ nombre: 'Chocolates', descripcion: 'Barras y bombones' }),
      ).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de categorías', async () => {
      repositoryMock.find.mockResolvedValue([categoria]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([categoria]);
    });
  });

  describe('findOne', () => {
    it('debe retornar una categoría por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(categoria);

      const resultado = await service.findOne(1);

      expect(resultado).toEqual(categoria);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('debe lanzar NotFoundException si la categoría no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar una categoría', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...categoria });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { nombre: 'Chocolates finos' });

      expect(resultado.nombre).toBe('Chocolates finos');
    });

    it('debe lanzar NotFoundException si la categoría a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.update(99, { nombre: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar una categoría', async () => {
      repositoryMock.findOneBy.mockResolvedValue(categoria);
      repositoryMock.softRemove.mockResolvedValue(categoria);

      const resultado = await service.remove(1);

      expect(resultado).toEqual(categoria);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(categoria);
    });

    it('debe lanzar NotFoundException si la categoría a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});