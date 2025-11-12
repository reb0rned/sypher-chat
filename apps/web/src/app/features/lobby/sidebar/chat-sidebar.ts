import {
  ChangeDetectionStrategy,
  Component,
  inject,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { select, Store } from '@ngxs/store';
import {
  ChatActions,
  ChatState,
  InfoSidebarType,
  UIActions,
  UIState,
  UserState,
} from '../../../store';
import { ChatItem } from './chat-item/chat-item';
import { Router } from '@angular/router';
import { Chat, ChatType } from '@chat/shared-types';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { Avatar } from '@chat/web/ui';
import { LoaderComponent } from '@chat/web/ui';
import {
  CreateChatGroupModal,
  CreateChatGroupModalResponseData,
} from './create-chat-group-modal/create-chat-group-modal';

@Component({
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    FormsModule,
    ChatItem,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    Avatar,
    LoaderComponent,
  ],
  templateUrl: './chat-sidebar.html',
  styleUrl: './chat-sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatSidebar {
  private store = inject(Store);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  searchTerm = select(ChatState.searchTerm);
  searchResults = select(ChatState.searchResults);
  isSearching = select(ChatState.isSearching);

  ChatType = ChatType;

  isSidebarOpen = select(UIState.sidebarIsOpen);
  currentUser = select(UserState.currentUser);
  chatList = select(ChatState.chatList);
  chatDirectList = select(ChatState.chatDirectList);
  chatGroupList = select(ChatState.chatGroupList);
  selectedChatId = select(ChatState.selectedChatId);

  openProfile(): void {
    const currentUser = this.currentUser();
    if (currentUser) {
      this.store.dispatch(
        new UIActions.OpenInfoSidebar(
          currentUser.username,
          !!currentUser,
          currentUser.avatar,
          InfoSidebarType.USER
        )
      );
    }

    this.store.dispatch(new UIActions.CloseSidebar());
  }

  selectChatItem(chatItemId: string): void {
    this.router.navigate(['/lobby', chatItemId]);
    this.store.dispatch(new ChatActions.SelectChat(chatItemId));
    this.store.dispatch(new ChatActions.LoadChatParticipants(chatItemId));
    this.store.dispatch(new UIActions.CloseSidebar());
  }

  closeSidebar(): void {
    this.store.dispatch(new UIActions.CloseSidebar());
  }

  openCreateChatGroupModal(): void {
    const dialogRef = this.dialog.open<CreateChatGroupModal, unknown, CreateChatGroupModalResponseData>(CreateChatGroupModal, {
      width: '600px',
    });

    dialogRef.afterClosed().subscribe(data => {
      if (data) {
        this.store.dispatch(new ChatActions.CreateGroupChat(data.groupName, data.participantsUsernames) );
      }
    });
  }

  onSearchChange(value: string) {
    this.store.dispatch(new ChatActions.SetSearchTerm(value));
    this.store.dispatch(new ChatActions.Search(value));
  }

  selectUser(user: { id: string; username: string }) {
    this.store.dispatch(new ChatActions.CreateChat(user.username));
    this.clearSearch();
    this.closeSidebar();
  }

  clearSearch() {
    this.store.dispatch(new ChatActions.ClearSearch());
  }

  showSearchResults = computed(() => {
    const results = this.searchResults();
    const term = this.searchTerm();
    return results && term.length >= 1;
  });

  hasUsers = computed(() => {
    const results = this.searchResults();
    const hasUsers = results && results.users && results.users.length > 0;
    return hasUsers;
  });

  onGroupSelect(group: Chat) {
    this.clearSearch();
    this.closeSidebar();
    this.router.navigate(['/lobby', group.id]);
  }
}
