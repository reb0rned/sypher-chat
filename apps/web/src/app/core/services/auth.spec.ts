import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngxs/store';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { UserActions } from '../../store';

describe('AuthService', () => {
  let service: AuthService;
  let mockHttp: Partial<HttpClient>;
  let mockStore: Partial<Store>;
  let mockRouter: Partial<Router>;

  beforeEach(() => {
    mockHttp = { post: jest.fn() };
    mockStore = { dispatch: jest.fn() };
    mockRouter = { navigate: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: HttpClient, useValue: mockHttp },
        { provide: Store, useValue: mockStore },
        { provide: Router, useValue: mockRouter },
      ],
    });

    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  it('should login and save token', (done) => {
    const token = '12345';
    (mockHttp.post as jest.Mock).mockReturnValue(of({ access_token: token }));

    service.login('test@mail.com', '123').subscribe(() => {
      expect(mockHttp.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/login',
        { email: 'test@mail.com', password: '123' },
        { withCredentials: true }
      );
      expect(localStorage.getItem('access_token')).toBe(token);
      expect(mockStore.dispatch).toHaveBeenCalledWith(new UserActions.InitializeUser());
      done();
    });
  });

  it('should register and save access token', (done) => {
    const token = 'register_token';
    (mockHttp.post as jest.Mock).mockReturnValue(of({ access_token: token }));

    service.register('test@gmail.com', 'pass123').subscribe(() => {
        expect(mockHttp.post).toHaveBeenCalledWith(
          'http://localhost:3000/api/auth/register',
          { email: 'test@gmail.com', password: 'pass123' },
        )
        expect(localStorage.getItem('access_token')).toBe(token)
        done()
    }) 
  })

  it('should refresh token on request', (done) => {
    const token = 'old_token'
    mockHttp.post = jest.fn().mockReturnValue(of({ access_token: 'new_token'}))

    service.refreshToken().subscribe(() => {
      expect(mockHttp.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/refresh',
        {},
        { withCredentials: true }
      )
      expect(localStorage.getItem('access_token')).toBe('new_token')
      done()
    })
  })

  it('should clear token and navigate on logout', (done) => {
    localStorage.setItem('access_token', 'oldToken');
    (mockHttp.post as jest.Mock).mockReturnValue(of(void 0));

    service.logout().subscribe(() => {
      expect(localStorage.getItem('access_token')).toBeNull();
      expect(mockStore.dispatch).toHaveBeenCalledWith(new UserActions.Logout());
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
      done();
    });
  });
});
