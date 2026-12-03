// Mocks reutilizables para las pruebas unitarias (mismo patrón del repositorio de la materia)

// Repositorio de TypeORM simulado: cada método es una función de Jest que se configura en cada prueba
export const createRepositoryMock = () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  softRemove: jest.fn(),
  createQueryBuilder: jest.fn(),
  manager: {
    count: jest.fn(),
    findOneBy: jest.fn(),
  },
});

// QueryBuilder simulado: los métodos encadenables devuelven el mismo objeto (mockReturnThis)
export const createQueryBuilderMock = () => ({
  innerJoin: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  addOrderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
});

// Service simulado para probar los controllers
export const createServiceMock = () => ({
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
});

// EntityManager simulado: se usa dentro de dataSource.transaction(...) en ventas
export const createManagerMock = () => ({
  findOne: jest.fn(),
  create: jest.fn((_entidad: unknown, datos: object) => ({ ...datos })),
  save: jest.fn((datos: unknown) => Promise.resolve(datos)),
  update: jest.fn(),
  increment: jest.fn(),
});

// Fecha AAAA-MM-DD sumando días a hoy (para probar vencimientos y promociones)
export const fechaRelativa = (dias: number) => {
  const h = new Date();
  h.setDate(h.getDate() + dias);
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
};