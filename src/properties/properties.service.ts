import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { PropertyStatus, PropertyType } from '@prisma/client';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createDto: CreatePropertyDto) {
    const property = await this.prisma.property.create({
      data: {
        title: createDto.title,
        description: createDto.description,
        price: createDto.price,
        type: createDto.type,
        status: PropertyStatus.ACTIVE,
        address: {
          create: {
            street: createDto.address.street,
            number: createDto.address.number,
            city: createDto.address.city,
            state: createDto.address.state,
            country: createDto.address.country,
            CEP: createDto.address.CEP,
          },
        },
      },
      include: {
        address: true,
      },
    });

    return property;
  }

  async findAll(filters: any) {
    const properties = await this.prisma.property.findMany({
      where: {
        ...(filters.city && { address: { city: { contains: filters.city } } }),
        ...(filters.state && { address: { state: { contains: filters.state } } }),
        ...(filters.type && { type: filters.type }),
        ...(filters.status && { status: filters.status }),
        ...(filters.minPrice && { price: { gte: filters.minPrice } }),
        ...(filters.maxPrice && { price: { lte: filters.maxPrice } }),
      },
      include: {
        address: true,
      },
    });

    return properties;
  }

  async findOne(id: number) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: { address: true },
    });

    if (!property) throw new NotFoundException('Property not found');
    return property;
  }

  async update(id: number, updateDto: UpdatePropertyDto) {
    const property = await this.prisma.property.update({
      where: { id },
      data: {
        ...updateDto,
        address: updateDto.address
          ? {
              update: {
                street: updateDto.address.street,
                number: updateDto.address.number,
                city: updateDto.address.city,
                state: updateDto.address.state,
                country: updateDto.address.country,
                CEP: updateDto.address.CEP,
              },
            }
          : undefined,
      },
      include: {
        address: true,
      },
    });

    return property;
  }

  async softDelete(id: number) {
    return this.prisma.property.update({
      where: { id },
      data: {
        status: PropertyStatus.INACTIVE,
      },
    });
  }
}
