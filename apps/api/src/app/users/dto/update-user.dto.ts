import { IsOptional, IsIn, IsString } from 'class-validator';
import type { UserRole } from '../schemas/user.schema';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsIn(['user', 'moderator', 'admin'])
  role?: UserRole;
}