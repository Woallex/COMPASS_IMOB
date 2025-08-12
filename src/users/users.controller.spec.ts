import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePatchUserDto } from './dto/update-patch-user.dto';
import { UserRole } from '@prisma/client';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsersService: Partial<Record<keyof UsersService, jest.Mock>> = {
    createUser: jest.fn(),
    updatePartialUser: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockPrismaService = {
    $queryRaw: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should call service.createUser and return the created user', async () => {
      const dto: CreateUserDto = {
        name: 'John',
        email: 'john@test.com',
        role: UserRole.USER,
        password: 'StrongP@ssw0rd!',
      };

      const createdUser = {
        id: 1,
        name: dto.name,
        email: dto.email,
        role: dto.role,
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUsersService.createUser!.mockResolvedValue(createdUser);

      const result = await controller.createUser(dto);

      expect(mockUsersService.createUser).toHaveBeenCalledWith(dto);
      expect(result).toEqual(createdUser);
    });
  });

  describe('updatePartialUser', () => {
    it('should call service.updatePartialUser with id and partial data, and return updated user', async () => {
      const dto: UpdatePatchUserDto = { name: 'Updated Name' };
      const updatedUser = {
        id: 1,
        name: 'Updated Name',
        email: 'john@test.com',
        role: UserRole.USER,
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUsersService.updatePartialUser!.mockResolvedValue(updatedUser);

      const result = await controller.updatePartialUser(dto, 1);

      expect(mockUsersService.updatePartialUser).toHaveBeenCalledWith(1, dto);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with query params and return paginated users', async () => {
      const query = { page: '1', limit: '10', name: 'John', email: 'john@test.com' };
      const paginatedResult = {
        data: [{ id: 1, name: 'John', email: 'john@test.com', role: UserRole.USER, status: 'ACTIVE' }],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockUsersService.findAll!.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(query);

      expect(mockUsersService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(paginatedResult);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with id and return the user', async () => {
      const user = {
        id: 1,
        name: 'John',
        email: 'john@test.com',
        role: UserRole.USER,
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUsersService.findOne!.mockResolvedValue(user);

      const result = await controller.findOne(1);

      expect(mockUsersService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(user);
    });
  });

  describe('remove', () => {
    it('should call service.remove with id and return the updated user status', async () => {
      const removedUser = { 
        id: 1, 
        name: 'John',
        email: 'john@test.com',
        role: UserRole.USER,
        status: 'INACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUsersService.remove!.mockResolvedValue(removedUser);

      const result = await controller.remove(1);

      expect(mockUsersService.remove).toHaveBeenCalledWith(1);
      expect(result).toEqual(removedUser);
    });
  });
});
