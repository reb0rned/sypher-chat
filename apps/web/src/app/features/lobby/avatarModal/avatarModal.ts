import { Component, computed, inject } from "@angular/core";
import { AvatarModalService } from "../../../core/services/avatar-modal";

@Component({
  selector: 'app-avatar-modal',
  templateUrl: './avatarModal.html',
  styleUrls: ['./avatarModal.scss'],
})
export class AvatarModal {
  avatarModalService = inject(AvatarModalService);

  closeAvatarModal() {
    this.avatarModalService.closeAvatarModal();
  }

  selectedAvatarUrl = this.avatarModalService.selectedAvatarViewUrl
}