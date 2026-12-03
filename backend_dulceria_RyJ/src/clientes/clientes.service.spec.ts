import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ClientesService } from './clientes.service';
import { Cliente } from './entities/cliente.entity';
import { createQueryBuilderMock, createRepositoryMock } from '../common/testing/mocks';

describe('ClientesService', () => {
  let service: ClientesService;

  const cliente = { id: 1, ciNit: '7894561', nombres: 'Pedro', apellidos: 'Choque Mamani' };

  const repositoryMock = createRepositoryMock();
  const queryBuilderMock = createQueryBuilderMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    repositoryMock.createQueryBuilder.mockReturnValue(queryBuilderMock);

    const module: TestingModule = await Test.createTestingModule({
      providers: [ClientesService, { provide: getRepositoryToken(Cliente), useValue: repositoryMock }],
    }).compile();

    service = module.get<ClientesService>(ClientesService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear un cliente nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(cliente);

      const resultado = await service.create({
        ciNit: '7894561',
        nombres: 'Pedro',
        apellidos: 'Choque Mamani',
      });

      expect(resultado).toEqual(cliente);
    });

    it('debe lanzar ConflictException si el CI/NIT ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(cliente);

      await expect(
        service.create({ ciNit: '7894561', nombres: 'Pedro', apellidos: 'Choque' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('buscar (observación: no traer todos los clientes)', () => {
    it('debe retornar los clientes paginados', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[cliente], 25]);

      const resultado = await service.buscar({ page: 2, limit: 10 });

      expect(resultado).toEqual({ data: [cliente], total: 25, page: 2, limit: 10, totalPages: 3 });
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(10);
      expect(queryBuilderMock.take).toHaveBeenCalledWith(10);
      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
    });

    it('debe filtrar cuando se envía un texto de búsqueda', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[cliente], 1]);

      const resultado = await service.buscar({ page: 1, limit: 10, search: 'mamani' });

      expect(resultado.total).toBe(1);
      expect(queryBuilderMock.andWhere).toHaveBeenCalled();
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(0);
    });

    it('no debe filtrar si la búsqueda solo tiene espacios', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.buscar({ page: 1, limit: 10, search: '   ' });

      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('debe lanzar NotFoundException si el cliente no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });
});