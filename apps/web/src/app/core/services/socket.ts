import { inject, Injectable } from '@angular/core';
import { io, ManagerOptions, Socket, SocketOptions } from 'socket.io-client';
import { AuthService } from './auth';
import { WSEvents, WSEventType, AuthErrorEvent, WS_AUTH_EVENTS } from '@chat/shared-types';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket!: Socket;
  private auth = inject(AuthService);
  private router = inject(Router);
  private isConnectedSubject = new BehaviorSubject(false)
  private isReconnectingSubject = new BehaviorSubject(false)
  isConnected$ = this.isConnectedSubject.asObservable()
  isReconnecting$ = this.isReconnectingSubject.asObservable()

  connect(): Observable<void> {
    const token = this.auth.getAccessToken();

    const socketUrl = environment.SOCKET_URL || '';
    const socketOptions: Partial<ManagerOptions & SocketOptions> = {
      transports: ['websocket', 'polling'],
      auth: token ? { token } : {},
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    }

    if (environment.production) {
      socketOptions.path = '/socket.io/'
    }

    this.socket = io(socketUrl, socketOptions);


    return new Observable<void>((observer) => {
      this.socket.on('connect', () => {
        this.isConnectedSubject.next(true)
        this.isReconnectingSubject.next(false);
        observer.next();
        observer.complete();
      });

      this.socket.on('connect_error', (error: Error) => {
        observer.error(error);
        this.isReconnectingSubject.next(true);
      });

      this.socket.on('disconnect', (reason: unknown) => {
        this.isConnectedSubject.next(false)
        this.isReconnectingSubject.next(true);
        console.log('Socket disconnected:', reason);
      });

      this.setupAuthListeners();
    });
  }

  emitEvent<T>(event: WSEventType, data: T) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }

  emit<T extends keyof WSEvents>(
    event: WSEventType,
    data: WSEvents[T]['request']
  ): Observable<WSEvents[T]['response']> {
    return new Observable(observer => {
      if (!this.socket?.connected) {
        observer.error(new Error('Socket not connected'));
        return;
      }

      this.socket.emit(event, data, (response: WSEvents[T]['response']) => {
        observer.next(response);
        observer.complete();
      });
    });
  }

  on<T extends keyof WSEvents>(
    event: WSEventType,
    callback: (data: WSEvents[T]['response']) => void
  ) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }
  }

  removeAllListeners(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.setupAuthListeners();
    }
  }

  private reconnectWithNewToken(newToken: string): void {

    this.isReconnectingSubject.next(true)

    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }

    this.socket = io(environment.BACKEND_URL, {
      transports: ['websocket', 'polling'],
      auth: { token: newToken }
    });

    this.socket.on('connect', () => {
      console.log('Socket reconnected with new token');
      this.isReconnectingSubject.next(false);
    });

    this.socket.on('disconnect', (reason: unknown) => {
      console.log('Socket disconnected:', reason);
    });

    this.setupAuthListeners();
  }

  private setupAuthListeners(): void {
    this.socket.on(WS_AUTH_EVENTS.TOKEN_EXPIRED, (data: AuthErrorEvent) => {
      this.isReconnectingSubject.next(true)
      console.warn('WebSocket token expired, attempting refresh...');
      this.handleTokenRefresh();
    });

    this.socket.on(WS_AUTH_EVENTS.AUTH_ERROR, (data: AuthErrorEvent) => {
      this.isReconnectingSubject.next(true)
      console.warn('WebSocket authentication error:', data.error);
      this.handleTokenRefresh();
    });

    this.socket.on(WS_AUTH_EVENTS.UNAUTHORIZED, (data: AuthErrorEvent) => {
      this.isReconnectingSubject.next(true)
      console.error('WebSocket unauthorized:', data.error);
      this.handleUnauthorized();
    });
  }

  private handleTokenRefresh(): void {

    this.auth.refreshToken().subscribe({
      next: (response) => {
        if (response?.access_token) {
          this.reconnectWithNewToken(response.access_token);
        } else {
          this.handleUnauthorized();
        }
      },
      error: (error) => {
        console.error('Token refresh failed:', error);
        this.handleUnauthorized();
      }
    });
  }

  private handleUnauthorized(): void {
    this.auth.logout().subscribe({
      next: () => {
        console.log('Logged out due to authentication failure');
      },
      error: (error) => {
        console.error('Logout failed:', error);
        this.router.navigate(['/login']);
      }
    });
  }
}