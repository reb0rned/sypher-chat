import { Component, computed, ElementRef, inject, ViewChild } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { select, Store } from '@ngxs/store';
import { ChatActions, ChatState, InfoSidebarType, UIActions, UIState, UserActions, UserState } from '../../store';
import { Avatar } from '@chat/web/ui';
import { Router } from '@angular/router';
import { FirebaseStorageService } from '../../core/services/firebaseStorage';
import { AvatarModalService } from '../../core/services/avatar-modal';
import { User } from '@chat/shared-types';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-info-sidebar',
  imports: [Avatar],
  templateUrl: './info-sidebar.html',
  styleUrls: ['./info-sidebar.scss'],
})
export class InfoSidebar {
  private authService = inject(AuthService);
  private firebaseStorageService = inject(FirebaseStorageService)
  private avatarModalService = inject(AvatarModalService);
  private store = inject(Store);
  private router = inject(Router);
  private toastService = inject(ToastService);

  @ViewChild('backdrop') backdrop!: ElementRef<HTMLDivElement>;
  
  isOpen = select(UIState.infoSidebarIsOpen);
  infoState = select(UIState.infoSidebarState);
  currentUser = select(UserState.currentUser);
  selectedUser = select(UserState.selectedUser);
  selectedChatMembers = select(ChatState.getSelectedChatParticipants);

  isCurrentUser = computed(() => this.infoState().isCurrentUser);
  sidebarTitle = computed(() => this.infoState().type === InfoSidebarType.GROUP ? 'Group Info' : 'Chat Info')

  isClosing = false;

  get userOnlineStatus() {
    if (this.isCurrentUser()) {
      return true
    }

    const selectedUser = this.selectedUser()
    if (selectedUser) {
      return selectedUser.isOnline
    }

    if (this.infoState().type === InfoSidebarType.GROUP) {
      return this.selectedChatMembers().some((user: User) => user.isOnline)
    }

    return false;
  }

  get chatMembersToShow() {
    const membersOrderList: User[] = [];
    this.selectedChatMembers().forEach(member => {
      if (member.id === this.currentUser()?.id){
        membersOrderList.unshift(member);
      } else {
        membersOrderList.push(member);
      }
    })
    return membersOrderList;
  }

  get shouldShowUserList() {
    if (!this.isCurrentUser() && this.infoState().type === InfoSidebarType.GROUP) {
      return true
    }
    return false;
  }

  get shouldShowLeaveBtn() {
    if (!this.isCurrentUser() && this.infoState().type === InfoSidebarType.GROUP) {
      return true
    }
    return false;
  }

  leaveGroup() {
    const title = this.infoState().title
    const userId = this.currentUser()?.id;
    const groupId = this.store.selectSnapshot(ChatState.chatGroupList).find(chat => chat.title === title)?.id;

    if (groupId && userId) {
      this.store.dispatch(new ChatActions.LeaveGroupChat(groupId, userId));
      this.store.dispatch(UIActions.CloseInfoSidebar);
      this.toastService.error('You have left the group chat!');
    }
  }

  get canSendMessage() {
    if (!this.isCurrentUser() && this.infoState().type === InfoSidebarType.USER) {
      return true;
    }
    return false;
  }

  async onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]

    if (!file) return;

    try {
      const url = await this.firebaseStorageService.uploadAvatar(file);
      this.store.dispatch(new UserActions.UpdateAvatar(url));
    } catch (err) {
      console.error(err);
    }
  }

  openFullScreen(url: string | null) {
    if (!url) return;
    this.avatarModalService.openAvatarModal(url);
  }

  sendMessage() {
    const username = this.infoState().title;

    if (username) {
      this.store.dispatch(new ChatActions.CreateChat(username));
    }
    this.store.dispatch(UIActions.CloseInfoSidebar);
  }

  close() {
    this.isClosing = true;

    const backdropEl = this.backdrop.nativeElement;
    const handler = () => {
      this.store.dispatch(UIActions.CloseInfoSidebar)
      this.isClosing = false;
      backdropEl.removeEventListener('animationend', handler);
    };

    backdropEl.addEventListener('animationend', handler);
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.store.dispatch(UIActions.CloseInfoSidebar);
      this.router.navigate(['/login']);
    });
  }


  viewUserProfile(user: User) {
    this.store.dispatch(new UIActions.OpenInfoSidebar(
      user.username,
      false,
      user.avatar,
      InfoSidebarType.USER
    ))
  }

  sendMessageToUser(user: User) {
    this.store.dispatch(new ChatActions.CreateChat(user.username))
  }
}
