import { TestBed } from '@angular/core/testing';
import { ChatService } from './chat';
import { SocketService } from './socket';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngxs/store';
import { of } from 'rxjs';
import { WSEventType, ChatListItem, Message, ChatJoinResponse, User, ChatType, MessageStatus } from '@chat/shared-types';

describe('ChatService', () => {
  let service: ChatService;
  let mockSocket: any;
  let mockStore: any;
  let mockHttp: any;

  beforeEach(() => {
    mockSocket = {
      emit: jest.fn(),
      emitEvent: jest.fn()
    };

    mockStore = {
      selectSnapshot: jest.fn()
    };

    mockHttp = {
      post: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        ChatService,
        { provide: SocketService, useValue: mockSocket },
        { provide: Store, useValue: mockStore },
        { provide: HttpClient, useValue: mockHttp }
      ]
    });

    service = TestBed.inject(ChatService);
  });

  it('should get chat items for current user', (done) => {
    mockStore.selectSnapshot.mockReturnValue({ id: '123' });
    const mockChats: ChatListItem[] = [{ id: '1', title: 'Test Chat', type: ChatType.DIRECT, avatarUrl: 'link', unreadCount: 0, isOnline: false }];
    mockSocket.emit.mockReturnValue(of(mockChats));

    service.getChatItems().subscribe((res) => {
      expect(res).toEqual(mockChats);
      expect(mockSocket.emit).toHaveBeenCalledWith(WSEventType.CHAT_LIST, { userId: '123' });
      done();
    });
  });

  it('should get messages for a chat', (done) => {
    const mockResponse = { messages: [] };
    mockSocket.emit.mockReturnValue(of(mockResponse));

    service.getMessages('chat123').subscribe((res) => {
      expect(res).toEqual(mockResponse);
      expect(mockSocket.emit).toHaveBeenCalledWith(WSEventType.CHAT_MESSAGES, {
        chatId: 'chat123',
        limit: 1000,
        offset: 0
      });
      done();
    });
  });

  it('should send a message', (done) => {
    mockStore.selectSnapshot.mockReturnValue({ id: 'user1' });
    const mockMsg: Message = { id: 'msg1', content: 'hi', timestamp: 12, status: MessageStatus.DELIVERED, chatId: '12', senderId: '2' };
    mockSocket.emit.mockReturnValue(of(mockMsg));

    service.sendMessage('chat1', 'hi').subscribe((res) => {
      expect(res).toEqual(mockMsg);
      expect(mockSocket.emit).toHaveBeenCalledWith(WSEventType.MESSAGE_SEND, {
        chatId: 'chat1',
        senderId: 'user1',
        content: 'hi'
      });
      done();
    });
  });

  it('should upload a file with correct params', (done) => {
    const formData = new FormData();
    const mockMsg: Message = { id: 'msg1', content: 'hi', timestamp: 12, status: MessageStatus.DELIVERED, chatId: '12', senderId: '2' };
    mockHttp.post.mockReturnValue(of(mockMsg));

    service.uploadFile('chat1', formData).subscribe((res) => {
      expect(res).toEqual(mockMsg);
      expect(mockHttp.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/files/upload/chat1'),
        formData,
        { withCredentials: true }
      );
      done();
    });
  });

  it('should join all chats', (done) => {
    const response: ChatJoinResponse = { success: true } as any;
    mockSocket.emit.mockReturnValue(of(response));

    service.joinAllChats().subscribe((res) => {
      expect(res).toEqual(response);
      expect(mockSocket.emit).toHaveBeenCalledWith(WSEventType.CHAT_JOIN_All, null);
      done();
    });
  });

  it('should call emitEvent for typing actions', () => {
    service.startTyping('chat1', 'user1');
    service.stopTyping('chat1', 'user1');

    expect(mockSocket.emitEvent).toHaveBeenCalledWith(WSEventType.USER_TYPING, { chatId: 'chat1', userId: 'user1' });
    expect(mockSocket.emitEvent).toHaveBeenCalledWith(WSEventType.USER_STOP_TYPING, { chatId: 'chat1', userId: 'user1' });
  });

  it('should throw error if no current user', () => {
    mockStore.selectSnapshot.mockReturnValue(null);
    expect(() => service['getCurrentUserId']()).toThrow('No current user found');
  });
});
