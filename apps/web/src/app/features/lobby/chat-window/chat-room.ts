import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  signal,
  Signal,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Avatar } from '@chat/web/ui';
import { select, Store } from '@ngxs/store';
import {
  ChatActions,
  ChatState,
  InfoSidebarType,
  UIActions,
  UserState,
} from '../../../store';
import { ChatListItem, ChatType, User } from '@chat/shared-types';
import { Router } from '@angular/router';
import { MessageItem } from './message-item/message-item';
import { FileLinkPipe } from '../../../core/pipes/fileLink';
import { ImageModalService } from '../../../core/services/image-modal';
import { AvatarModalService } from '../../../core/services/avatar-modal';
import { ToastService } from '../../../core/services/toast';
import { isBlacklisted } from 'apps/web/src/utils/file-blacklist';
import { PickerComponent } from '@ctrl/ngx-emoji-mart';
import { EmojiPickerService } from '../../../core/services/emojiPicker';

@Component({
  selector: 'app-chat-room',
  imports: [CommonModule, FormsModule, Avatar, MessageItem, FileLinkPipe, PickerComponent],
  templateUrl: './chat-room.html',
  styleUrl: './chat-room.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatRoom implements AfterViewInit, OnDestroy {
  @ViewChild('messagesContainer')
  messagesContainer!: ElementRef<HTMLDivElement>;

  @ViewChild('fileInput')
  fileInput!: ElementRef<HTMLInputElement>;

  @HostListener('document:keydown.escape')
  onEsc() {
    this.store.dispatch(new UIActions.CloseInfoSidebar());
    this.store.dispatch(new ChatActions.SelectChat(null));
    this.router.navigate(['/']);
  }

  private store = inject(Store);
  private imageModalService = inject(ImageModalService)
  private avatarModalService = inject(AvatarModalService);
  private router = inject(Router);
  private typingTimeout?: ReturnType<typeof setTimeout>;

  messages = select(ChatState.getSelectedChatReverseMessages);
  selectedChatParticipants = select(ChatState.getSelectedChatParticipants);
  msgWithAvatarAndStatus = computed(() => this.messages().map((message) => {
    const chatUsers = this.selectedChatParticipants();
    const avatarUrl = chatUsers?.find(u => u.id === message.senderId && u.id !== this.currentUserId())?.avatar || '';
    const OnlineStatus = chatUsers?.find(u => u.id === message.senderId && u.id !== this.currentUserId())?.isOnline ?? false
    return {
      message,
      avatarUrl,
      OnlineStatus
    }
  }));
  currentUserId = select(UserState.currentUserId) as Signal<string>;
  currentChat = select(ChatState.selectedChat) as Signal<ChatListItem>;
  private typingUsersSignal = select(ChatState.typingUsersForChat);
  private observer?: MutationObserver;
  isDragging = signal(false);
  isUploadingFiles = signal(false);
  selectedImage = this.imageModalService.selectedImageView
  selectedAvatarUrl = this.avatarModalService.selectedAvatarViewUrl;
  private toastService = inject(ToastService)
  emojiPickerService = inject(EmojiPickerService)

  typingUsersForCurrentChat: Signal<string[]> = computed(() => {
    const chat = this.currentChat();
    if (!chat) return [];
    
    const usersForChat = this.typingUsersSignal()(chat.id);
    
    return usersForChat.filter((id) => id !== this.currentUserId());
  });

  newMessage = '';

  sendMessage() {
    const content = this.newMessage.trim();
    const chatId = this.currentChat()?.id;
    if (!content || !chatId) {
      return;
    }

    this.store.dispatch(new ChatActions.SendMessage(chatId, content));
    this.newMessage = '';
    this.scrollToBottom();
  }

  get groupOnlineIndicator() {
    return this.selectedChatParticipants().some(user => user.isOnline && user.id !== this.currentUserId())
  }

  toggleInfoSidebar($event?: MouseEvent) {
    $event?.stopPropagation();
    const isCurrentUser = false;
    
    this.store.dispatch(
        new UIActions.OpenInfoSidebar(
        this.currentChat().title,
        isCurrentUser,
        this.currentChat().avatarUrl,
        this.currentChat().type === ChatType.DIRECT
          ? InfoSidebarType.USER
          : InfoSidebarType.GROUP
      )
    );
  }
  openInfoSidebarOnAvatarClick(userId?: string) {
    const user = this.selectedChatParticipants().find(u => u.id === userId);
    if (user) {
      this.store.dispatch(new UIActions.OpenInfoSidebar(
        user.username,
        user.id === this.currentUserId(),
        user.avatar,
        InfoSidebarType.USER
      ));
    }
  }

  toggleSidebar($event: MouseEvent) {
    $event.stopPropagation();
    this.store.dispatch(new UIActions.ToggleSidebar());
  }

  onInputChange() {
    const chatId = this.currentChat()?.id;
    const userId = this.currentUserId();
    if (!chatId || !userId) return;

    this.store.dispatch(new ChatActions.TypingStart(chatId, userId));

    if (this.typingTimeout) clearTimeout(this.typingTimeout);

    this.typingTimeout = setTimeout(() => {
      this.store.dispatch(new ChatActions.TypingStop(chatId, userId));
    }, 2000);
  }

  openFileDialog() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    
    if (!files?.length) return;
    
    this.uploadFiles(Array.from(files));
    
    input.value = '';
  }

  private async uploadFiles(files: File[]) {
    const chatId = this.currentChat()?.id;
    if (!chatId) return;

    this.isUploadingFiles.set(true);

    try {
      for (const file of files) {

        if (isBlacklisted(file)) {
          const error = isBlacklisted(file)
          this.toastService.error(error)
          continue
        }
        
        await this.store.dispatch(new ChatActions.SendFile(chatId, file))
      }
    } catch (error) {
      this.toastService.error('Unexpected error while uploading files');
    } finally {
      this.isUploadingFiles.set(false);
    }
  }

  ngAfterViewInit(): void {
    if (this.messagesContainer) {
      this.observer = new MutationObserver(() => {
        this.scrollToBottom()
      })
    }

    this.observer?.observe(this.messagesContainer.nativeElement, {
      childList: true,
      subtree: true
    })
  }

  private scrollToBottom() {
    if (this.messagesContainer) {
      const el = this.messagesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }
  
  ngOnDestroy(): void {
    this.observer?.disconnect()
  }

  @HostListener('dragenter', ['$event'])
  onDragEnter(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging.set(true);
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      this.isDragging.set(false);
    }
  }

  @HostListener('dragover', ['$event'])
  onDragOver(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  @HostListener('drop', ['$event'])
  onDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    this.isDragging.set(false);

    const files = e.dataTransfer?.files;
    if (!files?.length) return;

    this.uploadFiles(Array.from(files));
  }

  closeImageModal() {
    this.imageModalService.closeImageModal()
  }
  
  closeAvatarModal() {
    this.avatarModalService.closeAvatarModal()
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest('.emoji-picker-container') && !target.closest('button')) {
    this.emojiPickerService.showEmojiPicker.set(false);
  }
  }

  get showEmojiPicker() {
    return this.emojiPickerService.showEmojiPicker();
  }

  toggleEmojiPicker() {
    this.emojiPickerService.toggleEmojiPicker();
  }

  addEmoji(event: any) {
    this.newMessage += event.emoji.native;
  }
}