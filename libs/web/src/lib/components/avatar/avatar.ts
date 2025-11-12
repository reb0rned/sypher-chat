import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule , NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-avatar',
  imports: [CommonModule, NgOptimizedImage],
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Avatar {
  url = input.required<string | null>();
  isOnline = input<boolean>();
  size = input<number>(40);
}
