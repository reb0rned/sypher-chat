import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Register } from './register';
import { AuthService } from '../../core/services/auth';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('Register Component', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    authService = {
      register: jest.fn()
    } as any;

    router = {
      navigate: jest.fn()
    } as any;

    await TestBed.configureTestingModule({
      imports: [Register, ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show error if passwords do not match', () => {
    component.form.setValue({
      email: 'test@gmail.com',
      password: 'Test123',
      passwordCheck: 'Test'
    });

    expect(component.form.valid).toBe(false);
    expect(component.form.errors).toEqual({ passwordMismatch: true });
  });

  it('should call authService.register and redirect to login', () => {
    component.form.setValue({
      email: 'test@gmail.com',
      password: 'Test123',
      passwordCheck: 'Test123'
    });

    authService.register.mockReturnValue(of({ access_token: 'token' }));

    component.onSubmit();

    expect(authService.register).toHaveBeenCalledWith('test@gmail.com', 'Test123');
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(component.form.valid).toBe(true);
    expect(component.isSubmitting()).toBe(false);
  });
});
