import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IUser, UserRole } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private readonly logger: PinoLogger
  ) {
    this.logger.setContext(AuthService.name);
  }

  async validateUser(email: string, pass: string): Promise<IUser | null> {
    const user = await this.usersService.findByEmail(email);
    this.logger.info({ email }, 'Login attempt');
    if (user && await bcrypt.compare(pass, user.passwordHash)) {
      this.logger.info({ email, userId: user.id }, 'Login success');
      return user;
    }
    this.logger.warn({ email }, 'Login failed');
    return null;
  }

  async login(user: IUser, res: any) {
    this.logger.info({ userId: user.id, role: user.role }, 'User logged in');
    const payload = { sub: user.id, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(
      { sub: user.id }, 
      { secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-key', expiresIn: '7d' },
    );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true, 
      secure: true, 
      sameSite: 'strict', 
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
    });
    return { access_token: accessToken };
  }

  logout(res: any) {
    res.clearCookie('refreshToken');
    this.logger.info('User logged out successfully');
  }

  async refreshTokens(user: IUser, refreshToken: string, res: any) {
    this.logger.info({ userId: user.id }, 'Refresh tokens attempt');
    const payload = { sub: user.id, role: user.role };
    const newAccessToken = this.jwtService.sign(payload);
    const newRefreshToken = this.jwtService.sign(
      { sub: user.id },
      { secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-key', expiresIn: '7d' },
    );
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true, secure: true, sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000
    });

    this.logger.info({ userId: user.id }, 'Tokens refreshed successfully');
    return { access_token: newAccessToken };
  }

  async register(email: string, password: string, username?: string, role: UserRole = 'user') {
    const user = await this.usersService.create({
      email,
      password,
      username,
      role,
    });

    this.logger.info({ userId: user.id, email }, 'New user registered and created!');
    return user;
  }
}