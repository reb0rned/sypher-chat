import { Injectable, signal } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class AvatarModalService {
  private selectedAvatarUrl= signal<string | null>(null);
  selectedAvatarViewUrl = this.selectedAvatarUrl.asReadonly()

  openAvatarModal(url: string) {
    this.selectedAvatarUrl.set(url);
  }

  closeAvatarModal() {
    this.selectedAvatarUrl.set(null);
  }
}