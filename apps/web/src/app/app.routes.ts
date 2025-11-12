import { Route } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/authGuard';
import { ChatsResolver } from './chat.resolver';

export const appRoutes: Route[] = [
    {
    path: '',
    redirectTo: 'lobby',
    pathMatch: 'full'
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/register/register').then(m => m.Register)
  },
  {
      path: 'login',
      canActivate: [guestGuard],
      loadComponent: () => import('./features/login/login').then(m => m.Login)
  },
  {
      path: 'lobby',
      loadComponent: () => import('./features/lobby/lobby').then(m => m.Lobby),
      canActivate: [authGuard],
      resolve: { ready: ChatsResolver },
      children: [
        { path: '', loadComponent: () => import('./features/lobby/no-chat/no-chat').then(m => m.NoChat) },
        { path: ':chatId', loadComponent: () => import('./features/lobby/chat-window/chat-room').then(m => m.ChatRoom) }
      ],
  },
  { path: '**', redirectTo: 'lobby', pathMatch: 'full' },
];
