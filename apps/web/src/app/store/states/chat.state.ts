import { Injectable, inject } from '@angular/core';
import { State, Action, StateContext, Selector, Store } from '@ngxs/store';
import { ChatListItem, ChatType, User } from '@chat/shared-types';
import { ChatStateModel } from '../models/chat.model';
import { ChatActions } from '../actions/chat.actions';
import { ChatService } from '../../core/services/chat';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { UserState } from './user.state';
import { RouterNavigated } from '@ngxs/router-plugin';
import { SearchService } from '../../core/services/search';
import { Router } from '@angular/router';
import { ToastService } from '../../core/services/toast';

@State<ChatStateModel>({
  name: 'chat',
  defaults: {
    chatList: [],
    chatParticipants: {},
    messages: {},
    selectedChatId: null,
    isLoadingChatsList: false,
    error: null,
    typingUsers: {},
    unreadCounts: {},
    lastSeenMessages: {},
    searchTerm: '',
    searchResults: null,
    isSearching: false,
  },
})
@Injectable()
export class ChatState {
  private chatService = inject(ChatService);
  private searchService = inject(SearchService)
  private toastService = inject(ToastService)
  private router = inject(Router);
  private store = inject(Store);

  @Selector()
  static chatList(state: ChatStateModel) {
    return state.chatList;
  }

  @Selector()
  static chatParticipants(state: ChatStateModel) {
    return state.chatParticipants;
  }

  @Selector()
  static chatParticipantsByChatId(state: ChatStateModel) {
    return (chatId: string) => state.chatParticipants[chatId]?.items || [];
  }

  @Selector()
  static searchTerm(state: ChatStateModel) {
    return state.searchTerm;
  }

  @Selector()
  static searchResults(state: ChatStateModel) {
    return state.searchResults;
  }

  @Selector()
  static isSearching(state: ChatStateModel) {
    return state.isSearching;
  }

  @Selector()
  static chatDirectList(state: ChatStateModel): ChatListItem[] {
    return state.chatList.filter((chat) => chat.type === ChatType.DIRECT);
  }

  @Selector()
  static chatGroupList(state: ChatStateModel): ChatListItem[] {
    return state.chatList.filter((chat) => chat.type === ChatType.GROUP);
  }

  @Selector()
  static getChatMessages(state: ChatStateModel) {
    return (chatId: string) => state.messages[chatId]?.items || [];
  }

  @Selector()
  static getSelectedChatMessages(state: ChatStateModel) {
    if (!state.selectedChatId) return [];
    return state.messages[state.selectedChatId]?.items || [];
  }

  @Selector()
  static getSelectedChatReverseMessages(state: ChatStateModel) {
    if (!state.selectedChatId) return [];
    return [...(state.messages[state.selectedChatId]?.items || [])].reverse();
  }

  @Selector()
  static isChatMessagesLoading(state: ChatStateModel) {
    return (chatId: string) => state.messages[chatId]?.isLoading || false;
  }

  @Selector()
  static selectedChatId(state: ChatStateModel) {
    return state.selectedChatId;
  }

  @Selector()
  static selectedChat(state: ChatStateModel) {
    if (!state.selectedChatId) return null;
    return (
      state.chatList.find((chat) => chat.id === state.selectedChatId) || null
    );
  }

  @Selector()
  static getMessagesByChatId(state: ChatStateModel) {
    return (chatId: string) => state.messages[chatId] || [];
  }

  @Selector()
  static isLoadingChatsList(state: ChatStateModel) {
    return state.isLoadingChatsList;
  }

  @Selector()
  static getUnreadCount(state: ChatStateModel) {
    return (chatId: string) => state.unreadCounts[chatId] || 0;
  }

  @Selector()
  static typingUsersForChat(state: ChatStateModel) {
    return (chatId: string) => state.typingUsers[chatId] || [];
  }

  @Selector()
  static error(state: ChatStateModel) {
    return state.error;
  }

  @Selector()
  static getSelectedChatParticipants(state: ChatStateModel) {
    if (!state.selectedChatId) return [];
    return state.chatParticipants[state.selectedChatId]?.items || [];
  }

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  @Action(RouterNavigated)
  onRouteNav(ctx: StateContext<ChatStateModel>, action: RouterNavigated) {
    const chatId =
      action.routerState.root.firstChild?.firstChild?.params['chatId'];

    if (chatId) {
      ctx.patchState({
        selectedChatId: chatId,
      });

      ctx.dispatch(new ChatActions.MarkMessagesAsRead(chatId));
      this.store.dispatch(new ChatActions.LoadChatParticipants(chatId));
      this.store.dispatch(new ChatActions.LoadMessages(chatId));
    }

    // ctx.patchState({ activeId: chatId, loading: true });
    // return this.chatsApi.getChat(chatId).pipe(
    //   tap(chat => ctx.patchState({ loading: false, entities: { ...state.entities, [chat.id]: chat } })),
    //   catchError(() => { ctx.patchState({ loading: false }); return EMPTY; })
    // );
  }

  @Action(ChatActions.ReceiveMessage)
  receiveMessage(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.ReceiveMessage
  ) {
    const state = ctx.getState();
    const { message } = action;
    const chatId = message.chatId;

    const currentMessages = state.messages[chatId] || {
      items: [],
      isLoading: false,
    };

    const isExist = currentMessages.items.some((m) => m.id === message.id);
    if (isExist) {
      return;
    }

    ctx.patchState({
      messages: {
        ...state.messages,
        [chatId]: {
          items: [...currentMessages.items, message],
          isLoading: false,
        },
      },
    });

    const updatedChatList = state.chatList.map((chat) => {
      if (chat.id === chatId) {
        const updatedChat: ChatListItem = {
          ...chat,
          lastMessage: message.content,
          lastMessageDate: new Date(message.timestamp).getTime(),
          unreadCount:
            state.selectedChatId === chatId
              ? chat.unreadCount
              : (chat.unreadCount ?? 0) + 1,
        };
        return updatedChat;
      }
      return chat;
    });

    const sortedChatList = [...updatedChatList].sort((a, b) => {
    const aDate = a.lastMessageDate ?? 0;
    const bDate = b.lastMessageDate ?? 0;
    return bDate - aDate;
  });

    ctx.patchState({
      chatList: sortedChatList,
      unreadCounts: {
        ...state.unreadCounts,
        [chatId]:
          state.selectedChatId === chatId
            ? 0
            : (state.unreadCounts[chatId] ?? 0) + 1,
      },
    });
  }

  @Action(ChatActions.MarkMessagesAsRead)
  markMessagesAsRead(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.MarkMessagesAsRead
  ) {
    const state = ctx.getState();
    ctx.patchState({
      unreadCounts: {
        ...state.unreadCounts,
        [action.chatId]: 0,
      },
    });
  }

  @Action(ChatActions.CreateGroupChat)
  createGroupChat(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.CreateGroupChat
  ) {
    ctx.patchState({ isLoadingChatsList: true, error: null });

    return this.chatService.createChatGroup(action.name, action.participantsUsernames).pipe(
      tap((chatItem) => {
        ctx.dispatch(new ChatActions.CreateChatSuccess(chatItem));
        ctx.dispatch(new ChatActions.SelectChat(chatItem.id));
        this.store.dispatch(new ChatActions.LoadChatParticipants(chatItem.id));
        this.router.navigate(['/lobby', chatItem.id]);
      }),
      catchError((error) => {
        ctx.dispatch(new ChatActions.CreateChatFailure(error.message));
        return of(null);
      })
    );
  }

  @Action(ChatActions.LoadChatList)
  loadChats(ctx: StateContext<ChatStateModel>) {
    ctx.patchState({ isLoadingChatsList: true, error: null });

    const userId = this.store.selectSnapshot<User | null>(
      UserState.currentUser
    )?.id;

    if (!userId) {
      ctx.patchState({
        isLoadingChatsList: false,
        error: 'User not authenticated',
      });
      return of([]);
    }

    return this.chatService.getChatItems().pipe(
      tap((chatList) =>
        ctx.dispatch(new ChatActions.LoadChatsSuccess(chatList))
      ),
      catchError((error) => {
        ctx.dispatch(new ChatActions.LoadChatsFailure(error.message));
        return of([]);
      })
    );
  }

  @Action(ChatActions.LoadChatsSuccess)
  loadChatsSuccess(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadChatsSuccess
  ) {
    ctx.patchState({
      chatList: action.chatList,
      isLoadingChatsList: false,
      error: null,
    });
  }

  @Action(ChatActions.LoadChatsFailure)
  loadChatsFailure(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadChatsFailure
  ) {
    ctx.patchState({
      isLoadingChatsList: false,
      error: action.error,
    });
  }

  @Action(ChatActions.LoadChatParticipants)
  loadChatParticipants(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadChatParticipants
  ) {
    return this.chatService.getChatParticipants(action.chatId).pipe(
      tap((participants) => {
        ctx.patchState(
          {
            chatParticipants: {
              ...ctx.getState().chatParticipants,
              [action.chatId]: {
                items: participants,
                isLoading: true,
              },
            },
            error: null,
          }
        )
        ctx.dispatch(
          new ChatActions.LoadChatParticipantsSuccess(
            action.chatId, // just in case
            participants
          )
        );
      }),
      catchError((error) => {
        ctx.dispatch(new ChatActions.LoadChatParticipantsFailure(error.message));
        return of([]);
      })
    );
  }

  @Action(ChatActions.LoadChatParticipantsSuccess)
  loadChatParticipantsSuccess(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadChatParticipantsSuccess
  ) {
    ctx.patchState({
      chatParticipants: {
        ...ctx.getState().chatParticipants,
        [action.chatId]: {
          items: action.participants,
          isLoading: false,
        },
      },
      error: null,
    });
  }

  @Action(ChatActions.LoadChatParticipantsFailure)
  loadChatParticipantsFailure(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadChatParticipantsFailure
  ) {
    ctx.patchState({
      error: action.error,
    });
  }

  @Action(ChatActions.LoadMessages)
  loadMessages(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadMessages
  ) {
    ctx.patchState({
      messages: {
        ...ctx.getState().messages,
        [action.chatId]: {
          items: ctx.getState().messages[action.chatId]?.items,
          isLoading: true,
        },
      },
      error: null,
    });

    return this.chatService.getMessages(action.chatId).pipe(
      tap((messages) =>
        ctx.dispatch(
          new ChatActions.LoadMessagesSuccess(action.chatId, {
            items: messages.messages,
          })
        )
      ),
      catchError((error) => {
        ctx.dispatch(new ChatActions.LoadMessagesFailure(error.message));
        return of([]);
      })
    );
  }

  @Action(ChatActions.LoadMessagesSuccess)
  loadMessagesSuccess(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadMessagesSuccess
  ) {
    const state = ctx.getState();
    ctx.patchState({
      messages: {
        ...state.messages,
        [action.chatId]: {
          items: action.messages.items,
          isLoading: false,
        },
      },
      error: null,
    });
  }

  @Action(ChatActions.LoadMessagesFailure)
  loadMessagesFailure(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.LoadMessagesFailure
  ) {
    ctx.patchState({
      error: action.error,
    });
  }

  @Action(ChatActions.SendMessage)
  sendMessage(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.SendMessage
  ) {
    return this.chatService.sendMessage(action.chatId, action.content).pipe(
      tap((message) =>
        ctx.dispatch(new ChatActions.SendMessageSuccess(message))
      ),
      catchError((error) => {
        ctx.dispatch(new ChatActions.SendMessageFailure(error.message));
        return of(null);
      })
    );
  }

  @Action(ChatActions.SendMessageSuccess)
  sendMessageSuccess(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.SendMessageSuccess
  ) {
    const state = ctx.getState();
    const chatId = action.message.chatId;
    const currentMessages = state.messages[chatId] || {
      items: [],
      isLoading: false,
    };

    ctx.patchState({
      messages: {
        ...state.messages,
        [chatId]: {
          items: [...currentMessages.items],
          isLoading: false,
        },
      },
    });
  }

  @Action(ChatActions.SendMessageFailure)
  sendMessageFailure(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.SendMessageFailure
  ) {
    ctx.patchState({
      error: action.error,
    });
  }

  @Action(ChatActions.JoinAllChats)
  joinAllChats() {
    return this.chatService.joinAllChats().pipe(
      catchError(() => {
        return of(null);
      })
    );
  }

  @Action(ChatActions.JoinChat)
  joinChat(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.JoinChat
  ) {
    const userId = this.store.selectSnapshot<User | null>(
      UserState.currentUser
    )?.id as string;

    return this.chatService.joinChat(userId, action.chatId).pipe(
      catchError(() => {
        return of(null);
      })
    );
  }

  @Action(ChatActions.CreateChat)
  createChat(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.CreateChat
  ) {
    ctx.patchState({ isLoadingChatsList: true, error: null });

    const state = ctx.getState();
    const existingChat = state.chatList.find(chat => chat.title === action.username);

    if (existingChat) {
      ctx.dispatch(new ChatActions.SelectChat(existingChat.id));
      this.router.navigate(['/lobby', existingChat.id]);
      ctx.patchState({ isLoadingChatsList: false });
      return of(null);
    }

    return this.chatService.createChat(action.username).pipe(
      tap((chatItem) => {
        ctx.dispatch(new ChatActions.CreateChatSuccess(chatItem));
        ctx.dispatch(new ChatActions.SelectChat(chatItem.id));
        this.store.dispatch(new ChatActions.LoadChatParticipants(chatItem.id));
        this.router.navigate(['/lobby', chatItem.id]);
      }),
      catchError((error) => {
        ctx.dispatch(new ChatActions.CreateChatFailure(error.message));
        return of(null);
      })
    );
  }

  @Action(ChatActions.CreateChatSuccess)
  createChatSuccess(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.CreateChatSuccess
  ) {
    const state = ctx.getState();

    const updatedChatList = [
      action.chatItem,
      ...state.chatList.filter(chat => chat.id !== action.chatItem.id),
    ];

    ctx.patchState({
      chatList: updatedChatList,
      selectedChatId: action.chatItem.id,
      isLoadingChatsList: false,
      error: null,
    });

    ctx.dispatch(new ChatActions.LoadMessages(action.chatItem.id));
  }


  @Action(ChatActions.CreateChatFailure)
  createChatFailure(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.CreateChatFailure
  ) {
    ctx.patchState({
      isLoadingChatsList: false,
      error: action.error,
    });
  }

  @Action(ChatActions.SelectChat)
  selectChat(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.SelectChat
  ) {
    ctx.patchState({
      selectedChatId: action.chatId,
    });
  }

  @Action(ChatActions.ClearChatError)
  clearChatError(ctx: StateContext<ChatStateModel>) {
    ctx.patchState({
      error: null,
    });
  }

  @Action(ChatActions.SetSearchTerm)
  setSearchTerm(ctx: StateContext<ChatStateModel>, action: ChatActions.SetSearchTerm) {
    ctx.patchState({ searchTerm: action.term });
  }

  @Action(ChatActions.Search)
  search(ctx: StateContext<ChatStateModel>, action: ChatActions.Search) {
    const term = action.term.trim();
    if (term.length < 1) {
      ctx.dispatch(new ChatActions.ClearSearch());
      return;
    }

    ctx.patchState({ isSearching: true });

    return this.searchService.globalSearch(term).pipe(
      tap((results) => {
        ctx.dispatch(new ChatActions.SearchSuccess(results));
      }),
      catchError((error) => {
        ctx.dispatch(new ChatActions.SearchFailure(error.message));
        return of(null);
      })
    );
  }

  @Action(ChatActions.SearchSuccess)
  searchSuccess(ctx: StateContext<ChatStateModel>, action: ChatActions.SearchSuccess) {
    ctx.patchState({
      searchResults: action.results,
      isSearching: false,
    });
  }

  @Action(ChatActions.SearchFailure)
  searchFailure(ctx: StateContext<ChatStateModel>, action: ChatActions.SearchFailure) {
    ctx.patchState({
      searchResults: { users: [], groups: [] },
      isSearching: false,
      error: action.error,
    });
  }

  @Action(ChatActions.ClearSearch)
  clearSearch(ctx: StateContext<ChatStateModel>) {
    ctx.patchState({
      searchTerm: '',
      searchResults: null,
      isSearching: false,
    });
  }

  @Action(ChatActions.TypingStart)
  startTyping(ctx: StateContext<ChatStateModel>, action: ChatActions.TypingStart) {
    this.chatService.startTyping(action.chatId, action.userId);
  }

  @Action(ChatActions.TypingStop)
  stopTyping(ctx: StateContext<ChatStateModel>, action: ChatActions.TypingStop) {
    this.chatService.stopTyping(action.chatId, action.userId);
  }

  @Action(ChatActions.TypingReceived)
  typingReceived(ctx: StateContext<ChatStateModel>, action: ChatActions.TypingReceived) {
    console.log('TypingReceived', action.chatId, action.userId);
    const state = ctx.getState();
    const chatTyping = state.typingUsers[action.chatId] || [];

    if (!chatTyping.includes(action.userId)) {
      ctx.patchState({
        typingUsers: {
          ...state.typingUsers,
          [action.chatId]: [...chatTyping, action.userId],
        },
      });
    }
  }

  @Action(ChatActions.StopTypingReceived)
  stopTypingReceived(ctx: StateContext<ChatStateModel>, action: ChatActions.StopTypingReceived) {
    console.log('StopTypingReceived', action.chatId, action.userId);
    const state = ctx.getState();
    const chatTyping = state.typingUsers[action.chatId] || [];

    ctx.patchState({
      typingUsers: {
        ...state.typingUsers,
        [action.chatId]: chatTyping.filter(id => id !== action.userId),
      },
    });
  }

  @Action(ChatActions.SendFile)
  sendFile(ctx: StateContext<ChatStateModel>, action: ChatActions.SendFile) {
    const file = action.file;
    const chatId = action.chatId;
    const userId = this.store.selectSnapshot(UserState.currentUser)?.id;
    if (!userId) {
      ctx.dispatch(new ChatActions.SendFileFailure('No user'));
      return of(null);
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('chatId', chatId);
    formData.append('senderId', userId);

    return this.chatService.uploadFile(chatId, formData).pipe(
      tap((message) => ctx.dispatch(new ChatActions.SendFileSuccess(message))),
      catchError((error) => {
        ctx.dispatch(new ChatActions.SendFileFailure(error?.message || 'Upload failed'));
        return of(null);
      })
    );
  }

  @Action(ChatActions.SendFileSuccess)
  sendFileSuccess(ctx: StateContext<ChatStateModel>, action: ChatActions.SendFileSuccess) {
    ctx.dispatch(new ChatActions.ReceiveMessage(action.message));
  }

  @Action(ChatActions.UpdateChatAvatar)
  updateChatAvatar(
    ctx: StateContext<ChatStateModel>,
    action: ChatActions.UpdateChatAvatar
  ) {
    const state = ctx.getState();
    const updatedChatList = state.chatList.map(chat =>
      chat.id === action.chatId
        ? { ...chat, avatarUrl: action.avatarUrl }
        : chat
    );
    ctx.patchState({ chatList: updatedChatList });
  }

  @Action(ChatActions.ChatCreated)
  chatCreated(ctx: StateContext<ChatStateModel>, action: ChatActions.ChatCreated) {
    const state = ctx.getState();

    const updatedChatList = [
      action.chat,
      ...state.chatList.filter(chat => chat.id !== action.chat.id),
    ];

    ctx.patchState({ chatList: updatedChatList });
  }

  @Action(ChatActions.LeaveGroupChat)
  leaveGroupChat(ctx: StateContext<ChatStateModel>, action: ChatActions.LeaveGroupChat) {
    const state = ctx.getState();

    const existingChat = state.chatList.find(chat => chat.id === action.chatGroupId && chat.type === ChatType.GROUP);

    if (existingChat) {
      this.chatService.leaveGroupChat(action.chatGroupId, action.userId)
      this.router.navigate(['/lobby']);
      ctx.patchState({ isLoadingChatsList: false });
    }

    const updatedChatList = state.chatList.filter(chat => chat.id !== action.chatGroupId);
    ctx.patchState({ chatList: updatedChatList });
  }

  @Action(ChatActions.UserLeft)
  userLeft(ctx: StateContext<ChatStateModel>, { chatId, userId }: ChatActions.UserLeft) {
    const state = ctx.getState();
    const chat = state.chatList.find(c => c.id === chatId);
    if (!chat) return;

    const currentParticipiants = state.chatParticipants[chatId]?.items || []
    const user = currentParticipiants.find(u => u.id === userId)
    if (!user) return;

    this.toastService.success(`${user.username} has left the chat.`);

    const updatedParticipants = currentParticipiants.filter(u => u.id !== userId);

    ctx.patchState({
      chatParticipants: {
        ...state.chatParticipants,
        [chatId]: {
          items: updatedParticipants,
          isLoading: false,
        }
      }
    })
  }
}
