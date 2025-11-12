import { Injectable, signal } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class EmojiPickerService {
  showEmojiPicker = signal(false);


  toggleEmojiPicker() {
  this.showEmojiPicker.set(!this.showEmojiPicker());
  }
}