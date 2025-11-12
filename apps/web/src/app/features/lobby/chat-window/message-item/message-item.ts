import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Message } from '@chat/shared-types';
import { getFileExtension , getFileIcon } from '../../../../../utils/file-helpers'
import { FileLinkPipe } from '../../../../core/pipes/fileLink';
import { ImageModalService } from '../../../../core/services/image-modal';
import { Avatar } from '@chat/web/ui';

@Component({
  selector: 'app-message-item',
  imports: [CommonModule, FileLinkPipe, Avatar],
  templateUrl: './message-item.html',
  styleUrl: './message-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageItem {
  msg = input.required<Message>();
  avatarUrl = input<string>('');
  onlineStatus = input.required<boolean>();
  currentUserId = input.required<string>();
  private imageModalService = inject(ImageModalService);
  avatarClicked = output<string | undefined>();

  openInfoSidebarOnAvatarClick() {
    this.avatarClicked.emit(this.msg().senderId);
  }

  isImageModalOpen = signal(false);

  onImageClick() {
    this.imageModalService.openImageModal(this.msg());
  }

  getFileExtension = getFileExtension;
  getFileIcon = getFileIcon;
}

