import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { JwtHttpGuard } from '../auth/guards/jwt-http-guard';
import { UsersService } from '../users/users.service';
import { ChatService } from '../chat/chat.service';
import { PinoLogger } from 'nestjs-pino/PinoLogger';

@Controller('global-search')
export class GlobalSearchController {
  constructor(
    private readonly users: UsersService,
    private readonly chatService: ChatService,
    private readonly logger: PinoLogger
  ) {
    this.logger.setContext(GlobalSearchController.name)
  }

    @UseGuards(JwtHttpGuard)
    @Get('/:query')
    async globalUsersSearch(@Param('query') query: string, @Req() req) {
    const currentUserId = req.user.id;
    const users = await this.users.searchByUsername(query, currentUserId);
    const groups = await this.chatService.searchGroupsByName(query, currentUserId);

    this.logger.info({ userId: currentUserId, query }, `Found ${users.length} users and ${groups.length} groups`);
      return { 
        users,
        groups
      };
    }
}