import { Controller, Body, Param, Query, Post, Patch, Get, Delete, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';  
import { UpdatePatchUserDto } from './dto/update-patch-user.dto';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('users')
export class UsersController {

    constructor(
        private readonly usersService: UsersService,
        private readonly prisma: PrismaService
    ) {}

    @Get('test-db')
    async testDb() {
        try {
            await this.prisma.$queryRaw`SELECT 1`;
            return { message: 'Database connection working' };
        } catch (error) {
            return { message: 'Database connection failed', error: error.message };
        }
    }

    @Post()
    async createUser(@Body() data: CreateUserDto) {
        return this.usersService.createUser(data);
    }

    @Patch(':id')
    async updatePartialUser(@Body() data: UpdatePatchUserDto, @Param('id', ParseIntPipe) id: number) {
        return this.usersService.updatePartialUser(id, data);
    }

    @Get()
    async findAll(@Query() query: any) {
        return this.usersService.findAll(query);
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findOne(id);
    }

    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.remove(id);
    }

}
