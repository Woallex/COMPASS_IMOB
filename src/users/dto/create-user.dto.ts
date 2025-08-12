import { IsEmail, IsString, IsNotEmpty, IsStrongPassword, IsEnum } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty({ message: 'Name should not be empty' })
    name: string;

    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty({ message: 'Email should not be empty' })
    email: string;

    @IsStrongPassword(
        {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
        },
        { message: 'Password is not strong enough' },
    )
    @IsNotEmpty( { message: 'Password should not be empty' } )
    password: string;

    @IsEnum(UserRole, { message: 'Role must be one of the predefined user roles' })
    @IsNotEmpty( { message: 'Role should not be empty' } )
    role: UserRole;

}