import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UserActions } from '../../store';
import { Store } from '@ngxs/store';
import { Router } from '@angular/router';
import { environment } from 'apps/web/src/environments/environment';

const AUTH_API_URL = `${environment.BACKEND_URL}/api/auth`;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private accessTokenKey = 'access_token';
  private router = inject(Router);

  private http: HttpClient = inject(HttpClient);
  private store = inject(Store);

  public login(email: string, password: string): Observable<{ access_token: string }> {
    return this.http.post<{ access_token: string }>(`${AUTH_API_URL}/login`, { email, password }, { withCredentials: true }).pipe(
      tap(({ access_token }) => {
        if (access_token) {
          this.setAccessToken(access_token);
          this.store.dispatch(new UserActions.InitializeUser());
        }
      })
    );
  }

  public register(email: string, password: string): Observable<{ access_token: string }> {
    return this.http.post<{ access_token: string }>(`${AUTH_API_URL}/register`, { email, password }).pipe(
      tap(response => {
        if (response?.access_token) {
          this.setAccessToken(response.access_token);
        }
      }),
    );
  }

  public logout(): Observable<void> {
    return this.http.post<void>(`${AUTH_API_URL}/logout`, {}).pipe(
      tap(() => {
        this.clearAccessToken();
        this.store.dispatch(new UserActions.Logout());
        this.router.navigate(['/login']);
      })
    );
  }

  public refreshToken(): Observable<{ access_token: string }> {
    return this.http.post<{ access_token: string }>(`${AUTH_API_URL}/refresh`, {}, {withCredentials: true}).pipe(
      tap(response => {
        if (response?.access_token) {
          this.setAccessToken(response.access_token);
        }
      }),
    );
  }

  public isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  private setAccessToken(token: string) {
    localStorage.setItem(this.accessTokenKey, token);
  }

  public getAccessToken(): string | null {
    return localStorage.getItem(this.accessTokenKey);
  }

  private clearAccessToken() {
    localStorage.removeItem(this.accessTokenKey);
  }

  public forceLogout() {
    this.clearAccessToken()
    this.store.dispatch(new UserActions.Logout())
    this.router.navigate(['/login'])
  }
}
