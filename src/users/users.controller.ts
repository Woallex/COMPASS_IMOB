import { Controller, Body, Param, Post, Patch, Get, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';  
import { UpdatePatchUserDto } from './dto/update-patch-user.dto';

@Controller('users')
export class UsersController {

    constructor(private readonly usersService: UsersService) {}

    @Post()
    async createUser(@Body() data: CreateUserDto) {
        return this.usersService.createUser(data);
    }

    @Patch(':id')
    async updatePartialUser(@Body() data: UpdatePatchUserDto, @Param('id') id: number) {
        return this.usersService.updatePartialUser(id, data);
    }

    @Get()
    async findAll() {
        return this.usersService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: number) {
        return this.usersService.findOne(id);
    }

    @Delete(':id')
    async remove(@Param('id') id: number) {
        return this.usersService.remove(id);
    }

}
