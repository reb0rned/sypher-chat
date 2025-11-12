import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';
import { ChatService } from './chat.service';
import { MessageService } from './message.service';
import {
  WSEventType,
  ChatMessagesRequest,
  NewMessage,
  NewChat,
  ChatLeaveRequest,
  ChatJoinRequest,
} from '@chat/shared-types';
import { PinoLogger } from 'nestjs-pino';
import { createAdapter } from '@socket.io/redis-adapter'
import { createClient } from 'redis';

@WebSocketGateway({
  cors: {
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:4200',
      'http://localhost',
      'http://localhost:80',
      'http://api:3000',
      'http://chat-web:80',
      '*'
    ],
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  private connectedUsers = new Map<string, Socket>();

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly messageService: MessageService,
    private readonly logger: PinoLogger
  ) {
    this.logger.setContext(ChatGateway.name);
  }

  async afterInit(_server: Server) {
    try {
      const pubClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
      const subClient = pubClient.duplicate();

      await Promise.all([pubClient.connect(), subClient.connect()]);

      _server.adapter(createAdapter(pubClient, subClient));

      this.logger.info('Socket.io initialized with redis adapter');
    } catch (err) {
      this.logger.warn('Failed to initialize Redis adapter for Socket.io, fallback applied', err);
    }
  }


  async handleConnection(client: Socket) {
  }

  async handleDisconnect(client: Socket) {
    if (client.data?.user) {
      const userId = client.data.user.sub;

      this.connectedUsers.delete(userId);

      await this.chatService.updateUserOnlineStatus(userId, false);
      client.broadcast.emit(WSEventType.USER_OFFLINE, { userId });
    } else {
      console.log('Disconnected socket has no user data');
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_LIST)
  async handleChatList(
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.user.sub;

      if (userId && !this.connectedUsers.has(userId)) {
        this.connectedUsers.set(userId, client);
      }

      await this.chatService.updateUserOnlineStatus(userId, true);
      client.broadcast.emit(WSEventType.USER_ONLINE, { userId: userId });

      return await this.chatService.getUserChats(client.data.user.sub);
    } catch (error) {
      console.error('Error fetching chat list:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_MESSAGES)
  async handleChatMessages(
    @MessageBody() data: ChatMessagesRequest,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      return await this.messageService.getChatMessages(
        data.chatId,
        client.data.user.sub,
        data.offset,
        data.limit,
      );
    } catch (error) {
      console.error('Error fetching chat messages:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_NEW)
  async handleNewChat(
    @MessageBody() data: NewChat,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const chatItem = await this.chatService.createChat(client.data.user.sub, data.username);
      client.join(chatItem.id);

      const participants = await this.chatService.getChatParticipants(chatItem.id, client.data.user.sub);

      participants.forEach((participant) => {
        const socket = this.connectedUsers.get(participant.id);
        if (socket) {
          socket.join(chatItem.id);
          socket.emit(WSEventType.CHAT_NEW, chatItem);
        }
      });

      client.emit(WSEventType.CHAT_NEW, chatItem);

      return chatItem;
    } catch (error) {
      console.error('Error creating new chat:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_JOIN_All)
  async handleJoinAllChats(
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const chats = await this.chatService.getUserChats(client.data.user.sub);
      for (const chat of chats) {
        client.join(chat.id);
      }
      return { success: true };
    } catch (error) {
      console.error('Error joining all chats:', error);
      throw error;
    }
  };

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_JOIN)
  async handleJoinChat(
    @MessageBody() data: ChatJoinRequest,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { userId, chatId } = data;
      const chat = await this.chatService.joinChat(userId, chatId);
      client.join(chatId);

      client.to(chatId).emit(WSEventType.CHAT_JOIN, chat);

      return { success: true };
    } catch (error) {
      console.error('Error joining chat:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_LEAVE)
  async handleLeaveChat(
    @MessageBody() data: ChatLeaveRequest,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      await this.chatService.leaveChat(client.data.user.sub, data.chatId);
      client.leave(data.chatId);

      client.to(data.chatId).emit(WSEventType.CHAT_LEAVE, {
        userId: client.data.user.sub,
        chatId: data.chatId,
      });

      return { success: true };
    } catch (error) {
      console.error('Error leaving chat:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.GROUP_NEW)
  async handleNewGroup(
    @MessageBody() data: { name: string; participantUsernames: string[] },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const chat = await this.chatService.createGroupChat(client.data.user.sub, data.name, data.participantUsernames);
      client.join(chat.id);

      const participants = await this.chatService.getChatParticipants(chat.id, client.data.user.sub);

      participants.forEach((participant) => {
        const socket = this.connectedUsers.get(participant.id);
        if (socket) {
          socket.join(chat.id);
          socket.emit(WSEventType.CHAT_NEW, chat);
        }
      });

      client.emit(WSEventType.CHAT_NEW, chat);

      client.to(chat.id).emit(WSEventType.GROUP_NEW, chat);

      return chat;
    } catch (error) {
      console.error('Error creating new group chat:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.GROUP_ADD_MEMBER)
  async handleAddMemberToGroup(
    @MessageBody() data: { chatId: string; username: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const chat = await this.chatService.addMemberToGroupChat(client.data.user.sub, data.chatId, data.username);
      client.join(data.chatId);

      this.server.to(data.chatId).emit(WSEventType.GROUP_ADD_MEMBER, chat);

      return chat;
    } catch (error) {
      console.error('Error adding member to group chat:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.GROUP_REMOVE_MEMBER)
  async handleRemoveMemberFromGroup(
    @MessageBody() data: { chatId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const chat = await this.chatService.removeMemberFromGroupChat(client.data.user.sub, data.chatId);

      this.server.to(data.chatId).emit(WSEventType.GROUP_REMOVE_MEMBER, chat);

      return chat;
    } catch (error) {
      console.error('Error removing member from group chat:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_PARTICIPANTS)
  async handleGetChatParticipants(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      return await this.chatService.getChatParticipants(data.chatId, client.data.user.sub);
    } catch (error) {
      console.error('Error fetching chat participants:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.MESSAGE_SEND)
  async handleSendMessage(
    @MessageBody() data: NewMessage,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const message = await this.messageService.createMessage({
        ...data,
        senderId: client.data.user.sub,
      });

      client.join(data.chatId);

      this.server.to(data.chatId).emit(WSEventType.MESSAGE_RECEIVED, message);
      this.logger.info(`Message sent to chat ${data.chatId} by user ${client.data.user.sub}`);

      const updatedChat = await this.chatService.getChatById(data.chatId, client.data.user.sub);
      this.server.to(data.chatId).emit(WSEventType.CHAT_UPDATED, updatedChat);

      return message;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.USER_CURRENT)
  async handleGetCurrentUser(@ConnectedSocket() client: Socket) {
    try {
      const user = await this.chatService.getUserById(client.data.user.sub);
      await this.chatService.updateUserOnlineStatus(client.data.user.sub, true);

      client.broadcast.emit(WSEventType.USER_ONLINE, { userId: client.data.user.sub });

      return user;
    } catch (error) {
      console.error('Error fetching current user:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.USER_TYPING)
  handleUserTyping(@MessageBody() data: { chatId: string; userId: string }, @ConnectedSocket() client: Socket) {
    client.broadcast.to(data.chatId).emit(WSEventType.USER_TYPING, data);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.USER_STOP_TYPING)
  handleUserStopTyping(@MessageBody() data: { chatId: string; userId: string }, @ConnectedSocket() client: Socket) {
    client.broadcast.to(data.chatId).emit(WSEventType.USER_STOP_TYPING, data);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.FRIENDS_LIST)
  async handleFriendsUser(@ConnectedSocket() client: Socket) {
    try {
      return await this.chatService.getAllFriends(client.data.user.sub);
    } catch (error) {
      console.error('Error fetching user list:', error);
      throw error;
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage(WSEventType.CHAT_LEAVE)
  async handleChatLeave(@MessageBody() data: { chatId: string; userId: string }, @ConnectedSocket() client: Socket) {
    try {
      await this.chatService.leaveChat(data.chatId, data.userId);
      client.broadcast.to(data.chatId).emit(WSEventType.CHAT_LEAVE, data);
    } catch (error) {
      console.error('Error handling chat leave:', error);
      throw error;
    }
  }
}
