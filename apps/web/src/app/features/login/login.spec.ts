import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { AuthService } from '../../core/services/auth';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

describe('Login Component', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    authService = {
      login: jest.fn(),
    } as any;

    router = {
      navigate: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [Login, ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call authService.login and navigate on success', () => {
    component.form.setValue({ email: 'test@gmail.com', password: '12345' });
    authService.login.mockReturnValue(of({ access_token: 'token' }));

    component.onSubmit();

    expect(authService.login).toHaveBeenCalledWith('test@gmail.com', '12345');
    expect(router.navigate).toHaveBeenCalledWith(['/']);
    expect(component.isSubmitting()).toBe(false);
  });

  it('should set form error on login failure', () => {
    component.form.setValue({ email: 'test@gmail.com', password: 'wrong' });
    authService.login.mockReturnValue(throwError(() => new Error('Invalid')));

    component.onSubmit();

    expect(component.form.errors).toEqual({ invalidCredentials: true });
    expect(component.isSubmitting()).toBe(false);
  });
});
