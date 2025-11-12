import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ReconnectingIndicator } from "@chat/web/ui";

@Component({
  imports: [RouterModule, ReconnectingIndicator],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
