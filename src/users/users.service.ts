import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePatchUserDto } from './dto/update-patch-user.dto';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class UsersService {

    constructor(private readonly prisma: PrismaService) { }

    async createUser(data: CreateUserDto) {
        return this.prisma.user.create({
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
                createdAt: true,
            }
        });
    }

    async updatePartialUser(id: number, data: UpdatePatchUserDto) {
        return this.prisma.user.update({
            data,
            where: {
                id
            }
        });
    }

    async findAll() {
        return this.prisma.user.findMany({})
    }

    async findOne(id: number) {
        return this.prisma.user.findUnique({
            where: {
                id
            }
        });
    }

    async remove(id: number) {
        return this.prisma.user.update({
            where: {
                id
            },
            data: {
                isActive: false
            }
        });
    }
}
