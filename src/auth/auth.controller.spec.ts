import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    authService = {
      login: jest.fn(),
    } as any;

    authController = new AuthController(authService);
  });

  describe('login', () => {
    it('should return access_token when login is successful', async () => {
      const loginDto: LoginDto = { email: 'test@test.com', password: 'password' };
      const mockResponse = { access_token: 'mocked-token' };

      authService.login.mockResolvedValue(mockResponse);

      const result = await authController.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual(mockResponse);
    });

    it('should throw an error when login fails', async () => {
      const loginDto: LoginDto = { email: 'wrong@test.com', password: 'password' };
      const error = new Error('Invalid credentials');

      authService.login.mockRejectedValue(error);

      await expect(authController.login(loginDto)).rejects.toThrow('Invalid credentials');
      expect(authService.login).toHaveBeenCalledWith(loginDto);
    });
  });
});