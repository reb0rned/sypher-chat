import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../services/auth';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const accessToken = authService.getAccessToken();

  if(
    req.url.includes('/login') ||
    req.url.includes('/register') ||
    req.url.includes('/refresh')
  ) {
    return next(req)
  }

  let authReq = req;
  if (accessToken) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${accessToken}`),
      withCredentials: true
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {

        if(req.url.includes('/refresh')) {
          authService.forceLogout()
          return throwError(() => error);
        }

        return authService.refreshToken().pipe(
          switchMap((res) => {
            if (res?.access_token) {
              const retryReq = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${res.access_token}`)
              });
              return next(retryReq);
            }
            return throwError(() => error);
          }),
          catchError((refreshError) => {
            authService.logout();
            return throwError(() => refreshError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
