import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatSidebar } from './chat-sidebar';
import { Store } from '@ngxs/store';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { ChatActions, ChatState, UIActions, UIState, UserState } from '../../../store';
import { provideHttpClient } from '@angular/common/http';

describe('ChatSidebar', () => {
  let component: ChatSidebar;
  let fixture: ComponentFixture<ChatSidebar>;

  let mockStore: any;
  let mockRouter: any;
  let mockDialog: any;

  beforeEach(async () => {
    mockStore = {
      dispatch: jest.fn(),
      select: jest.fn().mockReturnValue(of([])),
      selectSignal: jest.fn((selector) => {
          if (selector === UIState.sidebarIsOpen) return () => true;
          if (selector === ChatState.chatList) return () => [];
          if (selector === ChatState.searchResults) return () => ({ users: [], groups: [] });
          if (selector === ChatState.searchTerm) return () => '';
          if (selector === ChatState.selectedChatId) return () => null;
          if (selector === ChatState.chatDirectList) return () => [];
          if (selector === ChatState.chatGroupList) return () => [];
          if (selector === UserState.currentUser) return () => ({ id: '1', username: 'Sanya' });
          return () => null;
      }),
    };

    mockRouter = {
      navigate: jest.fn()
    };

    mockDialog = {
      open: jest.fn().mockReturnValue({
      afterClosed: jest.fn().mockReturnValue(of(null))
      })
    };

    await TestBed.configureTestingModule({
      imports: [ChatSidebar],
      providers: [
      provideHttpClient(),
      { provide: Store, useValue: mockStore },
      { provide: Router, useValue: mockRouter },
      { provide: MatDialog, useValue: mockDialog }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatSidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
    });


  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch CloseSidebar on closeSidebar()', () => {
    component.closeSidebar();
    expect(mockStore.dispatch).toHaveBeenCalledWith(new UIActions.CloseSidebar());
  });

  it('should navigate and dispatch actions when selecting chat', () => {
    const chatId = '123';
    component.selectChatItem(chatId);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/lobby', chatId]);
    expect(mockStore.dispatch).toHaveBeenCalledWith(new ChatActions.SelectChat(chatId));
    expect(mockStore.dispatch).toHaveBeenCalledWith(new ChatActions.LoadChatParticipants(chatId));
  });

  it('should open create group dialog and dispatch action if closed with data', () => {
    const data = { groupName: 'Test Group', participantsUsernames: ['Dimon', 'Valdick'] };
    mockDialog.open.mockReturnValueOnce({
      afterClosed: jest.fn().mockReturnValue(of(data))
    });

    component.openCreateChatGroupModal();

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockStore.dispatch).toHaveBeenCalledWith(
      new ChatActions.CreateGroupChat(data.groupName, data.participantsUsernames)
    );
  });

  it('should dispatch SetSearchTerm and Search on search change', () => {
    const value = 'alex';
    component.onSearchChange(value);
    expect(mockStore.dispatch).toHaveBeenCalledWith(new ChatActions.SetSearchTerm(value));
    expect(mockStore.dispatch).toHaveBeenCalledWith(new ChatActions.Search(value));
  });

  it('should clear search and close sidebar after user select', () => {
    const user = { id: '1', username: 'alex' };
    component.selectUser(user);
    expect(mockStore.dispatch).toHaveBeenCalledWith(new ChatActions.CreateChat(user.username));
    expect(mockStore.dispatch).toHaveBeenCalledWith(new ChatActions.ClearSearch());
    expect(mockStore.dispatch).toHaveBeenCalledWith(new UIActions.CloseSidebar());
  });
});
