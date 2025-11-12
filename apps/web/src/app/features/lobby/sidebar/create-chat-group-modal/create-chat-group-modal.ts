import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { select, Store } from '@ngxs/store';
import { UserActions, UserState } from '../../../../store';
import { MatList, MatListItem } from '@angular/material/list';
import { User } from '@chat/shared-types';
import { MatIcon } from '@angular/material/icon';

export interface CreateChatGroupModalResponseData {
  groupName: string;
  participantsUsernames: string[];
}

@Component({
  selector: 'app-create-chat-group-modal',
  templateUrl: './create-chat-group-modal.html',
  styleUrl: './create-chat-group-modal.scss',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatList,
    MatListItem,
    MatIcon,
  ],
})
export class CreateChatGroupModal implements OnInit {
  private dialogRef: MatDialogRef<CreateChatGroupModal, CreateChatGroupModalResponseData> = inject(MatDialogRef<CreateChatGroupModal>);
  private store = inject(Store);
  public data = inject(MAT_DIALOG_DATA);

  searchTerm = signal('');
  groupName = signal('');
  users = select(UserState.users);
  usersForSelection = computed(() =>
    this.users().filter((user) => !this.selectedUsers().some(u => u.id === user.id))
  );
  friendsLoading = select(UserState.isLoading);
  searchResults = computed(() => {
    if (!this.searchTerm()) {
      return this.users().filter((user) => !this.selectedUsers().some(u => u.id === user.id));
    }
    const term = this.searchTerm().toLowerCase();
    return this.users().filter((user) =>
      user.username.toLowerCase().includes(term) && !this.selectedUsers().some(u => u.id === user.id)
    );
  });
  selectedUsers = signal<User[]>([]);

  username = '';
  usernameError = '';
  noSelectedUsersError = '';

  ngOnInit() {
    if (!this.users().length) {
      this.store.dispatch(new UserActions.LoadFriends());
    }
  }

  remove(user: User): void {
    this.selectedUsers.set(
      this.selectedUsers().filter((u) => u.id !== user.id)
    );
  }

  addUser(user: User): void {
    if (!this.selectedUsers().some((u) => u.id === user.id)) {
      this.selectedUsers.set([...this.selectedUsers(), user]);
    }
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onInputChange() {
    this.usernameError = '';
  }

  onCreate(): void {
    if (!this.groupName().trim()) {
      this.usernameError = 'Group name is required';
      return;
    }

    if (!this.selectedUsers().length) {
      this.noSelectedUsersError = 'At least one participant must be selected';
      return;
    }

    this.dialogRef.close({
      groupName: this.groupName(),
      participantsUsernames: this.selectedUsers().map(user => user.username),
    });
  }
}