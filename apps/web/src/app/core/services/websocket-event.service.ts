import { Injectable, inject } from '@angular/core';
import { SocketService } from './socket';
import { Store } from '@ngxs/store';
import { ChatActions, UserActions, UserState } from '../../store';
import { WSEventType, Message, ChatListItem } from '@chat/shared-types';

@Injectable({
  providedIn: 'root'
})
export class WebSocketEventService {
  private socketService = inject(SocketService);
  private store = inject(Store);
  private initialized = false;

  initialize(): void {
  if (this.initialized) return;
  this.initialized = true;
  this.setupMessageListeners();
  }

  private setupMessageListeners(): void {
    this.socketService.on<WSEventType.MESSAGE_RECEIVED>(WSEventType.MESSAGE_RECEIVED, (data: Message) => {
      this.store.dispatch(new ChatActions.ReceiveMessage(data));
    });

    this.socketService.on<WSEventType.CHAT_UPDATED>(WSEventType.CHAT_UPDATED, (chatData) => {
      this.store.dispatch(new ChatActions.UpdateChat(chatData));
    });

    this.socketService.on<WSEventType.USER_ONLINE>(WSEventType.USER_ONLINE, (data) => {
      this.store.dispatch(new UserActions.UpdateUserOnlineStatus(data.userId, true))
    });

    this.socketService.on<WSEventType.USER_OFFLINE>(WSEventType.USER_OFFLINE, (data) => {
      this.store.dispatch(new UserActions.UpdateUserOnlineStatus(data.userId, false))
    });

    this.socketService.on<WSEventType.USER_TYPING>(
      WSEventType.USER_TYPING,
      (data) => {
        console.log('Received USER_TYPING:', data);
        this.store.dispatch(new ChatActions.TypingReceived(data.chatId, data.userId));
      }
    );

    this.socketService.on<WSEventType.USER_STOP_TYPING>(
      WSEventType.USER_STOP_TYPING,
      (data) => {
        console.log('Received USER_STOP_TYPING:', data);
        this.store.dispatch(new ChatActions.StopTypingReceived(data.chatId, data.userId));
      }
    );

    this.socketService.on(WSEventType.CHAT_NEW, (data) => {
      const chatItem = data as ChatListItem;
      this.store.dispatch(new ChatActions.ChatCreated(chatItem));

      this.socketService.emit(WSEventType.CHAT_JOIN, { chatId: chatItem.id });
    });

    this.socketService.on(WSEventType.CHAT_LEAVE, (data) => {
      const { chatId, userId } = data as { chatId?: string; userId?: string };
      if (!chatId) return;

      this.store.dispatch(new ChatActions.UserLeft(chatId, userId));
    });
  }

  destroy(): void {
    this.socketService.removeAllListeners();
    this.initialized = false;
  }
}