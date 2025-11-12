import {
  ChangeDetectionStrategy,
  Component, computed,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Avatar } from '@chat/web/ui';
import { ChatListItem, ChatType } from '@chat/shared-types';
import { select } from '@ngxs/store';
import { ChatState } from '../../../../store';

@Component({
  selector: 'app-chat-item',
  imports: [CommonModule, FormsModule, Avatar],
  templateUrl: './chat-item.html',
  styleUrl: './chat-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatItem {
  chatItem = input.required<ChatListItem>();
  isActive = input<boolean>(false);
  getUnreadCount = select(ChatState.getUnreadCount);
  unreadCount = computed(() => this.getUnreadCount()(this.chatItem().id));

  get isItGroup() {
    return this.chatItem().type === ChatType.GROUP
  }

  chatItemSelected = output<string>();

  itemInteraction() {
    this.chatItemSelected.emit(this.chatItem().id)
  }
}
