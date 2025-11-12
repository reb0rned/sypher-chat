import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ChatJoinResponse,
  ChatListItem,
  ChatMessagesRequest,
  ChatMessagesResponse,
  Message,
  NewChat,
  NewMessage,
  User,
  WSEventType,
} from '@chat/shared-types';
import { Store } from '@ngxs/store';
import { UserState } from '../../store';
import { SocketService } from './socket';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private socketService = inject(SocketService);
  private store = inject(Store);
  private http = inject(HttpClient)
  private backendUrl = environment.BACKEND_URL || 'http://localhost:3000';

  getChatItems(): Observable<ChatListItem[]> {
    const userId = this.getCurrentUserId();

    return this.socketService.emit<WSEventType.CHAT_LIST>(WSEventType.CHAT_LIST, { userId });
  }

  getMessages(chatId: string): Observable<ChatMessagesResponse> {
    const body: ChatMessagesRequest = { chatId, limit: 1000, offset: 0 };

    return this.socketService.emit<WSEventType.CHAT_MESSAGES>(WSEventType.CHAT_MESSAGES, body)
  }

  sendMessage(chatId: string, content: string): Observable<Message> {
    const userId = this.getCurrentUserId();

    const message: NewMessage = {
      chatId,
      senderId: userId,
      content,
    };

    return this.socketService.emit<WSEventType.MESSAGE_SEND>(WSEventType.MESSAGE_SEND, message)
  }

  uploadFile(chatId: string, formData: FormData) {
    return this.http.post<Message>(`${this.backendUrl}/api/files/upload/${chatId}`, formData, {
      withCredentials: true
    });
  }

  joinAllChats(): Observable<ChatJoinResponse> {
    return this.socketService.emit<WSEventType.CHAT_JOIN_All>(WSEventType.CHAT_JOIN_All, null);
  }

  joinChat(userId: string, chatId: string): Observable<ChatJoinResponse> {
    return this.socketService.emit<WSEventType.CHAT_JOIN>(WSEventType.CHAT_JOIN, { userId, chatId });
  }

  createChat(username: string): Observable<ChatListItem> {
    const newChat: NewChat = {
      username,
    }
    return this.socketService.emit<WSEventType.CHAT_NEW>(WSEventType.CHAT_NEW, newChat);
  }

  getChatParticipants(chatId: string): Observable<User[]> {
    return this.socketService.emit<WSEventType.CHAT_PARTICIPANTS>(WSEventType.CHAT_PARTICIPANTS, { chatId });
  }

  createChatGroup(name: string, participantUsernames: string[]): Observable<ChatListItem> {
    const newChat: {
      name: string;
      participantUsernames: string[];
    } = {
      name,
      participantUsernames
    }
    return this.socketService.emit<WSEventType.GROUP_NEW>(WSEventType.GROUP_NEW, newChat);
  }

  addMemberToChatGroup(chatId: string, username: string): Observable<ChatListItem> {
    const body = {
      chatId,
      username
    }
    return this.socketService.emit<WSEventType.GROUP_ADD_MEMBER>(WSEventType.GROUP_ADD_MEMBER, body);
  }

  removeMemberFromGroup(chatId: string, userId: string): Observable<ChatListItem> {
    const body = {
      chatId,
      userId
    }
    return this.socketService.emit<WSEventType.GROUP_REMOVE_MEMBER>(WSEventType.GROUP_REMOVE_MEMBER, body);
  }

  private getCurrentUserId(): string {
    const currentUser = this.store.selectSnapshot(UserState.currentUser);
    if (!currentUser) {
      throw new Error('No current user found');
    }
    return currentUser.id;
  }

  startTyping(chatId: string, userId: string) {
    this.socketService.emitEvent(WSEventType.USER_TYPING, { chatId, userId });
  }

  stopTyping(chatId: string, userId: string) {
    this.socketService.emitEvent(WSEventType.USER_STOP_TYPING, { chatId, userId });
  }

  leaveGroupChat(chatId: string, userId: string) {
    this.socketService.emitEvent(WSEventType.CHAT_LEAVE, { chatId, userId });
  }
}
