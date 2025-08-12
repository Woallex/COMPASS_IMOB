import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '@prisma/client';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: typeof mockPrisma;

  const mockPrisma = {
    user: {
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    $transaction: jest.fn(),
  };

    beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = mockPrisma;
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create a user and return cleaned data', async () => {
      const dto = {
        name: 'John',
        email: 'john@test.com',
        role: UserRole.USER,
        status: 'ACTIVE',
        password: 'StrongP@ssw0rd!',
      };

      const createdUser = {
        id: 1,
        name: 'John',
        email: 'john@test.com',
        role: 'USER',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.create.mockResolvedValue(createdUser);

      const result = await service.createUser(dto);
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: dto,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).toEqual(createdUser);
    });
  });

  describe('updatePartialUser', () => {
    it('should update partial user data', async () => {
      const updatedUser = {
        id: 1,
        name: 'New Name',
        email: 'new@test.com',
        role: 'USER',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.update.mockResolvedValue(updatedUser);

      const result = await service.updatePartialUser(1, { name: 'New Name' });
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: 'New Name' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).toEqual(updatedUser);
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const users = [
        { id: 1, name: 'John', email: 'john@test.com', role: 'USER', status: 'ACTIVE' },
        { id: 2, name: 'Jane', email: 'jane@test.com', role: 'USER', status: 'ACTIVE' },
      ];
      const count = 2;

      mockPrisma.$transaction.mockResolvedValueOnce([users, count]);

      const result = await service.findAll({ page: '1', limit: '10' });
      
      expect(mockPrisma.$transaction).toHaveBeenCalledWith([
        expect.objectContaining({}),
        expect.objectContaining({}),
      ]);
      expect(result).toEqual({
        data: users,
        total: count,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });
  
   describe('findOne', () => {
    it('should return a user by id', async () => {
      const user = {
        id: 1,
        name: 'John',
        email: 'john@test.com',
        role: 'USER',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.findUnique.mockResolvedValue(user);

      const result = await service.findOne(1);
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).toEqual(user);
    });
  });

  describe('remove', () => {
    it('should set user status to INACTIVE', async () => {
      const updatedUser = { 
        id: 1, 
        name: 'John',
        email: 'john@test.com',
        role: 'USER',
        status: 'INACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.update.mockResolvedValue(updatedUser);

      const result = await service.remove(1);
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'INACTIVE' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      expect(result).toEqual(updatedUser);
    });
  });

});
