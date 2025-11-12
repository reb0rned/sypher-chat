import { Module } from '@nestjs/common';
import { ChatModule } from '../chat/chat.module';
import { GlobalSearchController } from './globalSearch.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    ChatModule,
    UsersModule,
  ],
  controllers: [GlobalSearchController],
  providers: [],
  exports: [],
})
export class GlobalSearchModule {}
