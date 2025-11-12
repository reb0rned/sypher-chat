import { IsEmail, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import type { UserRole } from '../schemas/user.schema';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  password: string;

  @IsOptional()
  username?: string;

  @IsOptional()
  @IsIn(['user', 'moderator', 'admin'])
  role?: UserRole;
}