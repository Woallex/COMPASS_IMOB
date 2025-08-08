import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePatchUserDto } from './dto/update-patch-user.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { User } from '@prisma/client';

type CleanUser = Omit<User, 'password' | 'updatedAt' | 'createdAt' | 'name' | 'email' | 'role'>;

export type PaginatedResult<T> = {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

@Injectable()
export class UsersService {

    constructor(private readonly prisma: PrismaService) { }

    async createUser(data: CreateUserDto): Promise<CleanUser> {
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

    async updatePartialUser(id: number, data: UpdatePatchUserDto): Promise<CleanUser> {
        //delete data.status;
        return this.prisma.user.update({
            where: {
                id
            },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
                updatedAt: true,
            }
        });
    }

    async findAll(query: { name?: string; email?: string; status?: string; page?: string; limit?: string } = {}): Promise<PaginatedResult<User>> {
        const where = {
            ...(query.name && { name: { contains: query.name, mode: 'insensitive' } }),
            ...(query.email && { email: { contains: query.email, mode: 'insensitive' } }),
            ...(query.status !== undefined && { status: query.status === 'ACTIVE' }),
        };

        const select = {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
        };

        const page = parseInt(query.page ?? '', 10) || 1;
        const limit = parseInt(query.limit ?? '', 10) || 10;

        return this.paginate(this.prisma.user, page, limit, where, select);
    }

    async findOne(id: number): Promise<CleanUser | null> {
        return this.prisma.user.findUnique({
            where: {
                id,
            },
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
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async remove(id: number): Promise<CleanUser> {
        return this.prisma.user.update({
            where: {
                id,
            },
            data: {
                status: 'INACTIVE'
            },
            select: {
                id: true,
                status: true,
            }
        });
    }

    private async paginate(
        model: any,
        page = 1,
        limit = 10,
        where = {},
        select = {},
        orderBy = { id: 'desc' },
    ) {
        const skip = (page - 1) * limit;
        const take = limit;

        const [data, total] = await this.prisma.$transaction([
            model.findMany({
                where,
                take,
                skip,
                select,
                orderBy,
            }),
            model.count({ where }),
        ]);

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
}
