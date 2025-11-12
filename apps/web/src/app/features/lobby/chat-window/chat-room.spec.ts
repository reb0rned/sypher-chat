import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatRoom } from './chat-room';
import { Store } from '@ngxs/store';
import { Router } from '@angular/router';
import { ToastService } from '../../../core/services/toast';
import { ImageModalService } from '../../../core/services/image-modal';
import { AvatarModalService } from '../../../core/services/avatar-modal';
import { ChatActions, ChatState, UIActions, UserState } from '../../../store';
import { signal } from '@angular/core';
import { ChatType, MessageStatus } from '@chat/shared-types';

describe('ChatRoom', () => {
  let component: ChatRoom;
  let fixture: ComponentFixture<ChatRoom>;
  let mockStore: any;
  let mockRouter: any;
  let mockToast: any;
  let mockImageModalService: any;
  let mockAvatarModalService: any;

  beforeEach(async () => {
    mockStore = { 
      dispatch: jest.fn(),
      selectSignal: jest.fn().mockImplementation((selector: any) => {
        if (selector === ChatState.getSelectedChatReverseMessages) {
          return signal([{ id: 'm1', chatId: '2', senderId: '1', content: 'Hello', timestamp: 1, status: MessageStatus.DELIVERED }]);
        }
        if (selector === ChatState.getSelectedChatParticipants) {
          return signal([{ id: '1', avatar: 'url', username: 'test', email: 'test@gmail.com', isOnline: true }]);
        }
        if (selector === UserState.currentUserId) {
          return signal('2');
        }
        if (selector === ChatState.selectedChat) {
          return signal({ id: '2', title: 'Chat', avatarUrl: 'linkToAvatar', type: ChatType.DIRECT, unreadCount: 0, isOnline: true });
        }
        if (selector === ChatState.typingUsersForChat) {
          return signal((chatId: string) => chatId === '2' ? ['1'] : []);
        }
        return signal(null);
      })
    };
    mockRouter = { navigate: jest.fn() };
    mockToast = { error: jest.fn() };
    mockImageModalService = { openImageModal: jest.fn(), closeImageModal: jest.fn(), selectedImageView: signal(null) };
    mockAvatarModalService = { closeAvatarModal: jest.fn(), selectedAvatarViewUrl: signal(null) };

    await TestBed.configureTestingModule({
      imports: [ChatRoom],
      providers: [
        { provide: Store, useValue: mockStore },
        { provide: Router, useValue: mockRouter },
        { provide: ToastService, useValue: mockToast },
        { provide: ImageModalService, useValue: mockImageModalService },
        { provide: AvatarModalService, useValue: mockAvatarModalService },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatRoom);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sendMessage() should dispatch ChatActions.SendMessage and clear input', () => {
    component.currentChat = signal({ id: '1', title: 'Chat', type: ChatType.DIRECT, avatarUrl: 'linkToAvatar', unreadCount: 0, isOnline: true });
    component.newMessage = 'Hello';
    component.sendMessage();
    expect(mockStore.dispatch).toHaveBeenCalledWith(expect.any(ChatActions.SendMessage));
    expect(component.newMessage).toBe('');
  });

  it('onInputChange() should dispatch TypingStart and TypingStop', () => {
    jest.useFakeTimers();
    component.currentChat = signal({ id: '1', title: 'Chat', type: ChatType.DIRECT, avatarUrl: 'linkToAvatar', unreadCount: 0, isOnline: true });
    component.onInputChange();
    expect(mockStore.dispatch).toHaveBeenCalledWith(expect.any(ChatActions.TypingStart));
    jest.advanceTimersByTime(2000);
    expect(mockStore.dispatch).toHaveBeenCalledWith(expect.any(ChatActions.TypingStop));
    jest.useRealTimers();
  });

  it('openFileDialog() should trigger file input click', () => {
    component.fileInput = { nativeElement: { click: jest.fn() } } as any;
    component.openFileDialog();
    expect(component.fileInput.nativeElement.click).toHaveBeenCalled();
  });

  it('closeImageModal() should call image modal service', () => {
    component.closeImageModal();
    expect(mockImageModalService.closeImageModal).toHaveBeenCalled();
  });

  it('closeAvatarModal() should call avatar modal service', () => {
    component.closeAvatarModal();
    expect(mockAvatarModalService.closeAvatarModal).toHaveBeenCalled();
  });

  it('toggleSidebar() should dispatch UIActions.ToggleSidebar', () => {
    const event = { stopPropagation: jest.fn() } as any;
    component.toggleSidebar(event);
    expect(mockStore.dispatch).toHaveBeenCalledWith(expect.any(UIActions.ToggleSidebar));
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('openInfoSidebarOnAvatarClick() should dispatch UIActions.OpenInfoSidebar', () => {
    component.selectedChatParticipants = signal([{ id: '1', username: 'Alex', email: 'test@gmail.com', avatar: 'linkToAvatar', isOnline: true }]);
    component.currentUserId = signal('2');
    component.openInfoSidebarOnAvatarClick('1');
    expect(mockStore.dispatch).toHaveBeenCalledWith(expect.any(UIActions.OpenInfoSidebar));
  });

  it('msgWithAvatarAndStatus computed should include avatarUrl and OnlineStatus', () => {
    component.messages = signal([{ id: 'm1', chatId: '2', senderId: '1', content: 'Hello', timestamp: 1, status: MessageStatus.DELIVERED }]);
    component.selectedChatParticipants = signal([{ id: '1', avatar: 'url', username: 'test', email: 'test@gmail.com', isOnline: true }]);
    component.currentUserId = signal('2');
    const result = component.msgWithAvatarAndStatus();
    expect(result[0].avatarUrl).toBe('url');
    expect(result[0].OnlineStatus).toBe(true);
  });
});
