import { inject, Injectable } from '@angular/core';
import { User, WSEventType } from '@chat/shared-types';
import { Observable } from 'rxjs';
import { SocketService } from './socket';
import { HttpClient } from '@angular/common/http';
import { environment } from 'apps/web/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private socketService = inject(SocketService);
  private http = inject(HttpClient);
  private backendUrl = environment.BACKEND_URL || 'http://localhost:3000';

  getCurrentUserFromSocket(): Observable<User | null> {
    return this.socketService.emit<WSEventType.USER_CURRENT>(WSEventType.USER_CURRENT, null);
  }

  updateAvatar(avatarUrl: string): Observable<User> {
    return this.http.post<User>(`${this.backendUrl}/api/users/upload-avatar`, { avatarUrl }, {
      withCredentials: true
    });
  }

  getFriends(): Observable<User[]> {
    return this.socketService.emit<WSEventType.FRIENDS_LIST>(WSEventType.FRIENDS_LIST, null);
  }
}