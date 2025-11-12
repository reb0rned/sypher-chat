import { Injectable, signal } from "@angular/core";
import { Message } from "@chat/shared-types";


@Injectable({
    providedIn: 'root'
})
export class ImageModalService {
  private selectedImage = signal<Message | null>(null);
  selectedImageView = this.selectedImage

  openImageModal(msg: Message) {
    this.selectedImage.set(msg);
  }

  closeImageModal() {
    this.selectedImage.set(null);
  }
}