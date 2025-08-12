import { Test, TestingModule } from '@nestjs/testing';
import { PropertiesService } from './properties.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { PropertyStatus, PropertyType } from '@prisma/client';
import { CreatePropertyDto } from './dto/create-property.dto';

describe('PropertiesService', () => {
  let service: PropertiesService;
  let prisma: typeof mockPrismaService;

  const mockPrismaService = {
    property: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  } as any;

 beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PropertiesService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<PropertiesService>(PropertiesService);
    prisma = mockPrismaService;

    jest.clearAllMocks();
  });

  describe('create', () => {
  it('should create a property with address', async () => {
    const dto: CreatePropertyDto = {
      title: 'Casa Bonita',
      description: 'Linda casa com piscina',
      price: 500000,
      type: PropertyType.SALE,
      address: {
        street: 'Rua A',
        number: '123',
        city: 'Cidade',
        state: 'Estado',
        CEP: '12345-678',
        country: 'Brasil',
      },
    };

    const createdProperty = {
      id: 1,
      title: dto.title,
      description: dto.description,
      price: dto.price,
      type: dto.type,
      status: PropertyStatus.ACTIVE,
      address: { ...dto.address },
    };

    prisma.property.create.mockResolvedValue(createdProperty);

    const result = await service.create(dto);

    expect(prisma.property.create).toHaveBeenCalledWith({
      data: {
        title: dto.title,
        description: dto.description,
        price: dto.price,
        type: dto.type,
        status: PropertyStatus.ACTIVE,
        address: {
          create: {
            street: dto.address.street,
            number: dto.address.number,
            city: dto.address.city,
            state: dto.address.state,
            CEP: dto.address.CEP,
            country: dto.address.country,
          },
        },
      },
      include: {
        address: true,
      },
    });

    expect(result).toEqual(createdProperty);
  });
});

  describe('findAll', () => {
    it('should find properties with filters and pagination', async () => {
      const query = {
        page: '1',
        limit: '10',
        type: PropertyType.SALE,
        city: 'Cidade',
        state: 'Estado',
        minPrice: '100000',
        maxPrice: '600000',
      };

      const foundProperties = [
        {
          id: 1,
          title: 'Casa Bonita',
          price: 500000,
          type: PropertyType.SALE,
          status: PropertyStatus.ACTIVE,
          address: {
            city: 'Cidade',
            state: 'Estado',
            country: 'Brasil',
            street: 'Rua A',
            number: '123',
            CEP: '12345-678',
          },
        },
      ];

      prisma.property.findMany.mockResolvedValue(foundProperties);

      const result = await service.findAll(query);

      expect(prisma.property.findMany).toHaveBeenCalledWith({
        where: {
          type: PropertyType.SALE,
          price: { gte: Number(query.minPrice), lte: Number(query.maxPrice) },
          address: {
            city: { contains: query.city },
            state: { contains: query.state },
          },
        },
        include: { address: true },
        skip: 0,
        take: 10,
      });

      expect(result).toEqual(foundProperties);
    });
  });

  describe('findOne', () => {
    it('should find one property by id', async () => {
      const property = {
        id: 1,
        title: 'Casa Bonita',
        price: 500000,
        type: PropertyType.SALE,
        status: PropertyStatus.ACTIVE,
        address: {
          street: 'Rua A',
          number: '123',
          city: 'Cidade',
          state: 'Estado',
          CEP: '12345-678',
          country: 'Brasil',
        },
      };

      prisma.property.findUnique.mockResolvedValue(property);

      const result = await service.findOne(1);

      expect(prisma.property.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { address: true },
      });
      expect(result).toEqual(property);
    });

    it('should throw NotFoundException if property not found', async () => {
      prisma.property.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
     it('should update a property including address', async () => {
    const updateDto = {
      title: 'Casa Atualizada',
      price: 550000,
      address: {
        street: 'Rua B',
        number: '456',
        city: 'Outra Cidade',
        state: 'Outro Estado',
        CEP: '98765-432',
        country: 'Brasil',
      },
    };

    const updatedProperty = {
      id: 1,
      title: updateDto.title,
      price: updateDto.price,
      type: PropertyType.SALE,
      status: PropertyStatus.ACTIVE,
      description: 'Descrição antiga',
      address: { ...updateDto.address },
    };

    prisma.property.update.mockResolvedValue(updatedProperty);

    const result = await service.update(1, updateDto);

    const { address } = updateDto;

    expect(prisma.property.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        ...updateDto,
        address: address
          ? {
              update: {
                street: address.street,
                number: address.number,
                city: address.city,
                state: address.state,
                country: address.country,
                CEP: address.CEP,
              },
            }
          : undefined,
      },
      include: { address: true },
    });

    expect(result).toEqual(updatedProperty);
  });

  it('should update a property without address', async () => {
    const updateDto = {
      title: 'Casa Atualizada Sem Endereço',
      price: 400000,
    };

    const updatedProperty = {
      id: 1,
      title: updateDto.title,
      price: updateDto.price,
      type: PropertyType.RENT,
      status: PropertyStatus.ACTIVE,
      description: 'Descrição antiga',
      address: {
        street: 'Rua antiga',
        number: '111',
        city: 'Cidade antiga',
        state: 'Estado antigo',
        CEP: '00000-000',
        country: 'Brasil',
      },
    };

    prisma.property.update.mockResolvedValue(updatedProperty);

    const result = await service.update(1, updateDto);

    expect(prisma.property.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        ...updateDto,
        address: undefined,
      },
      include: { address: true },
    });

    expect(result).toEqual(updatedProperty);
  });
});

  describe('remove', () => {
    it('should set property status to INACTIVE', async () => {
      const updatedProperty = {
        id: 1,
        status: PropertyStatus.INACTIVE,
        address: {
          street: 'Rua A',
          number: '123',
          city: 'Cidade',
          state: 'Estado',
          CEP: '12345-678',
          country: 'Brasil',
        },
      };

      prisma.property.update.mockResolvedValue(updatedProperty);

      const result = await service.remove(1);

      expect(prisma.property.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: PropertyStatus.INACTIVE },
        include: {
          address: true,
        },
      });

      expect(result).toEqual(updatedProperty);
    });
  });
  
});
