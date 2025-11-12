import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatSidebar } from './sidebar/chat-sidebar';
import { RouterOutlet } from '@angular/router';
import { InfoSidebar } from '../info-sidebar/info-sidebar';
import { AvatarModalService } from '../../core/services/avatar-modal';
import { AvatarModal } from "./avatarModal/avatarModal";

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ChatSidebar,
    RouterOutlet,
    InfoSidebar,
    AvatarModal
],
  templateUrl: './lobby.html',
  styleUrl: './lobby.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Lobby {
  avatarModalService = inject(AvatarModalService);

  ifSelectedAvatar = this.avatarModalService.selectedAvatarViewUrl;
}
