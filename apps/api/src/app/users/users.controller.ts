import { Controller, Get, Param, Patch, Body, Post, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtHttpGuard } from '../auth/guards/jwt-http-guard';
import { uploadAvatarDto } from './dto/upload-avatar.dto';

@Controller('users')
export class UsersController {
  constructor(
    private readonly users: UsersService,
  ) {}

  @Roles('admin')
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.users.findById(id);
  }

  @Roles('admin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.users.update(id, body);
  }

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @UseGuards(JwtHttpGuard)
  @Post('/upload-avatar')
  async uploadAvatar(@Req() req, @Body() uploadAvatarDto: uploadAvatarDto) {
    const userId = req.user.id;
    return this.users.uploadAvatar(userId, uploadAvatarDto.avatarUrl);
  }
}