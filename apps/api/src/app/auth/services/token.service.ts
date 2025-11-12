import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(private readonly jwt: JwtService) {}

  verifyAccess<T extends object>(token?: string): T {
    if (!token) throw new UnauthorizedException('NO_TOKEN');
    try {
      return this.jwt.verify<T>(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'access-secret-key',
      });
    } catch (e: unknown) {
      const code = (e as Error)?.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID';
      throw new UnauthorizedException(code);
    }
  }
}