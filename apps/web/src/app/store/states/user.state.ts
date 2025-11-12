import { inject, Injectable } from '@angular/core';
import { State, Action, StateContext, Selector, Store } from '@ngxs/store';
import { UserStateModel } from '../models/user.model';
import { UserActions } from '../actions/user.actions';
import { tap, catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ChatListItem, ChatType, User } from '@chat/shared-types';
import { UserService } from '../../core/services/user';
import { SocketService } from '../../core/services/socket';
import { WebSocketEventService } from '../../core/services/websocket-event.service';
import { ChatActions } from '../actions/chat.actions';
import { UIActions } from '../actions/ui.actions';
import { ChatState } from './chat.state';
import { InfoSidebarType } from '../models/ui.model';

@State<UserStateModel>({
  name: 'user',
  defaults: {
    currentUser: null,
    users: [],
    selectedUser: null,
    isLoading: false,
    error: null,
  },
})
@Injectable()
export class UserState {
  private socketService = inject(SocketService);
  private webSocketEventService = inject(WebSocketEventService)
  private userService = inject(UserService);
  private store = inject(Store);

  @Selector()
  static currentUser(state: UserStateModel) {
    return state.currentUser;
  }

  @Selector()
  static users(state: UserStateModel) {
    return state.users;
  }

  @Selector()
  static getUserOnlineStatus(state: UserStateModel) {
    return (userId: string) => {
      const user = state.users.find(u => u.id === userId);
      return user?.isOnline ?? false;
    };
}

  @Selector()
  static selectedUser(state: UserStateModel) {
    return state.selectedUser;
  }

  @Selector()
  static isLoading(state: UserStateModel) {
    return state.isLoading;
  }

  @Selector()
  static error(state: UserStateModel) {
    return state.error;
  }

  @Selector()
  static currentUserId(state: UserStateModel) {
    return state.currentUser?.id || null;
  }

  @Selector()
  static getUserById(state: UserStateModel) {
    return (id: string) => state.users.find((user) => user.id === id);
  }

  @Action(UserActions.InitializeUser)
  initializeUser(ctx: StateContext<UserStateModel>) {
    return this.socketService.connect().pipe(
      tap(() => {
        this.webSocketEventService.initialize();
      }),
      switchMap(() => ctx.dispatch(new UserActions.LoadUser())),
      tap(() => {
        ctx.dispatch([
          new ChatActions.LoadChatList(),
          new ChatActions.JoinAllChats()
        ]);
      })
    );
  }

  @Action(UserActions.LoadUser)
  loadUser(ctx: StateContext<UserStateModel>) {
    ctx.patchState({ isLoading: true, error: null });

    return this.userService.getCurrentUserFromSocket().pipe(
      tap((user) => ctx.dispatch(new UserActions.LoadUserSuccess(user))),
      catchError((error) => {
        ctx.dispatch(new UserActions.LoadUserFailure(error.message));
        return of(null);
      })
    );
  }

  @Action(UserActions.LoadUserSuccess)
  loadUserSuccess(
    ctx: StateContext<UserStateModel>,
    action: UserActions.LoadUserSuccess
  ) {
    ctx.patchState({
      currentUser: action.user,
      isLoading: false,
      error: null,
    });
  }

  @Action(UserActions.LoadUserFailure)
  loadUserFailure(
    ctx: StateContext<UserStateModel>,
    action: UserActions.LoadUserFailure
  ) {
    ctx.patchState({
      isLoading: false,
      error: action.error,
    });
  }

  @Action(UserActions.LoadFriends)
  loadUsers(ctx: StateContext<UserStateModel>) {
    ctx.patchState({ isLoading: true, error: null });

    return this.userService.getFriends().pipe(
      tap((friends) => ctx.dispatch(new UserActions.LoadFriendsSuccess(friends))),
      catchError((error) =>
        ctx.dispatch(new UserActions.LoadFriendsFailure(error.message))
      )
    );
  }

  @Action(UserActions.LoadFriendsSuccess)
  loadUsersSuccess(
    ctx: StateContext<UserStateModel>,
    action: UserActions.LoadFriendsSuccess
  ) {
    ctx.patchState({
      users: action.users,
      isLoading: false,
      error: null,
    });
  }

  @Action(UserActions.LoadFriendsFailure)
  loadUsersFailure(
    ctx: StateContext<UserStateModel>,
    action: UserActions.LoadFriendsFailure
  ) {
    ctx.patchState({
      isLoading: false,
      error: action.error,
    });
  }

  @Action(UserActions.SetCurrentUser)
  setCurrentUser(
    ctx: StateContext<UserStateModel>,
    action: UserActions.SetCurrentUser
  ) {
    ctx.patchState({
      currentUser: action.user,
    });
  }

  @Action(UserActions.SelectUser)
  selectUser(
    ctx: StateContext<UserStateModel>,
    action: UserActions.SelectUser
  ) {
    ctx.patchState({
      selectedUser: action.user,
    });
  }

  @Action(UserActions.UpdateUserOnlineStatus)
  updateUserOnlineStatus(
    ctx: StateContext<UserStateModel>,
    action: UserActions.UpdateUserOnlineStatus
  ) {
    const state = ctx.getState();
    const updatedUsers: User[] = state.users.map((user) =>
      user.id === action.userId
        ? ({
            ...user,
            isOnline: action.isOnline,
            lastSeen: action.lastSeen,
          } as User)
        : user
    );

    ctx.patchState({
      users: updatedUsers,
    });
  }

  @Action(UserActions.ClearUserError)
  clearUserError(ctx: StateContext<UserStateModel>) {
    ctx.patchState({
      error: null,
    });
  }

  @Action(UserActions.UpdateAvatar)
  updateAvatar(
    ctx: StateContext<UserStateModel>,
    action: UserActions.UpdateAvatar
  ) {
    return this.userService.updateAvatar(action.avatarUrl).pipe(
      tap((user) => {
        ctx.patchState({ currentUser: user });

        this.store.dispatch(new UIActions.OpenInfoSidebar(
          user.username,
          true,
          user.avatar || '',
          InfoSidebarType.USER
        ));

        this.store.selectSnapshot<ChatListItem[]>(ChatState.chatList)
          .filter(chat => chat.type === ChatType.DIRECT)
          .forEach(chat => {
            if (chat.avatarUrl.includes(user.id)) {
              this.store.dispatch(new ChatActions.UpdateChatAvatar(
                chat.id,
                user.avatar
              ));
            }
        });
      })
    );
  }
}
