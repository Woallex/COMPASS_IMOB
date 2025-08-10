import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { UserRole, UserStatus } from '@prisma/client';

jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    usersService = {
      findByEmail: jest.fn(),
    } as any;

    jwtService = {
      sign: jest.fn(),
    } as any;

    authService = new AuthService(usersService, jwtService);
  });

  describe('validateUser', () => {
    it('should return user without password when credentials are valid', async () => {
      const mockUser = {
        id: 1,
        name: 'Test User',
        email: 'test@test.com',
        password: 'hashed',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      usersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.validateUser('test@test.com', 'password');

      expect(usersService.findByEmail).toHaveBeenCalledWith('test@test.com');
      expect(bcrypt.compare).toHaveBeenCalledWith('password', 'hashed');
      expect(result).toEqual({
        id: 1,
        name: 'Test User',
        email: 'test@test.com',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
    });

    it('should return null when user is not found', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      const result = await authService.validateUser('notfound@test.com', 'password');

      expect(result).toBeNull();
    });

    it('should return null when password is invalid', async () => {
      const mockUser = {
        id: 1,
        name: 'Test User',
        email: 'test@test.com',
        password: 'hashed',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      usersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await authService.validateUser('test@test.com', 'wrongpass');

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access_token when credentials are valid', async () => {
      const loginDto: LoginDto = { email: 'test@test.com', password: 'password' };
      const mockUser = { id: 1, email: 'test@test.com' };

      jest.spyOn(authService, 'validateUser').mockResolvedValue(mockUser);
      jwtService.sign.mockReturnValue('signed-token');

      const result = await authService.login(loginDto);

      expect(authService.validateUser).toHaveBeenCalledWith('test@test.com', 'password');
      expect(jwtService.sign).toHaveBeenCalledWith({ email: 'test@test.com', sub: 1 });
      expect(result).toEqual({ access_token: 'signed-token' });
    });

    it('should throw error when credentials are invalid', async () => {
      const loginDto: LoginDto = { email: 'wrong@test.com', password: 'password' };

      jest.spyOn(authService, 'validateUser').mockResolvedValue(null);

      await expect(authService.login(loginDto)).rejects.toThrow('Invalid credentials');
    });
  });
});
