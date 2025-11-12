import { AuthController } from './auth.controller';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: any;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
      validateUser: jest.fn(),
      logout: jest.fn(),
      refreshTokens: jest.fn(),
    };

    controller = new AuthController(authService);
  });

  it('register should call authService.register and authService.login', async () => {
    const registerDto = { email: 'test@gmail.com', password: '123', username: 'user' };
    const user = { id: 1, email: 'test@gmail.com' };
    authService.register.mockResolvedValue(user);
    authService.login.mockResolvedValue({ accessToken: 'token' });

    const res = {};
    const result = await controller.register(registerDto, res as any);

    expect(authService.register).toHaveBeenCalledWith('test@gmail.com', '123', 'user');
    expect(result).toEqual({ message: 'Registration successful', email: user.email });
  });

  it('login should call validateUser and login', async () => {
    const loginDto = { email: 'test@gmail.com', password: '123' };
    const user = { id: 1 };
    authService.validateUser.mockResolvedValue(user);
    authService.login.mockResolvedValue({ accessToken: 'token' });

    const res = {};
    const result = await controller.login(loginDto, res as any);

    expect(authService.validateUser).toHaveBeenCalledWith('test@gmail.com', '123');
    expect(authService.login).toHaveBeenCalledWith(user, res);
    expect(result).toEqual({ accessToken: 'token' });
  });

  it('login should throw UnauthorizedException if validateUser returns null', async () => {
    authService.validateUser.mockResolvedValue(null);
    const loginDto = { email: 'notvalid@gmail.com', password: 'wrong' };
    await expect(controller.login(loginDto, {} as any))
      .rejects.toThrow('Invalid credentials')
  });

  it('logout should call authService.logout', async () => {
    const res = {};
    await controller.logout(res as any);
    expect(authService.logout).toHaveBeenCalledWith(res);
  });

  it('refresh should call authService.refreshTokens', async () => {
    const user = { id: 1 };
    const req = { user, cookies: { refreshToken: 'refresh123' }, headers: {} } as any;
    const res = {};
    authService.refreshTokens.mockResolvedValue({ accessToken: 'token' });

    const result = await controller.refresh(req, res as any);

    expect(authService.refreshTokens).toHaveBeenCalledWith(user, 'refresh123', res);
    expect(result).toEqual({ accessToken: 'token' });
  });
});
