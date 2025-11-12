import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngxs/store';
import { UIActions } from '../../../store';

@Component({
  selector: 'app-no-chat',
  imports: [CommonModule],
  templateUrl: './no-chat.html',
  styleUrl: './no-chat.scss',
})
export class NoChat {
  private store = inject(Store);

  toggleSidebar(): void {
    this.store.dispatch(new UIActions.ToggleSidebar())
  }
}
