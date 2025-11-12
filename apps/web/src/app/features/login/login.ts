import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  form = new FormGroup({
    email: new FormControl('', {
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      validators: [Validators.required],
    }),
  });

  isSubmitting = signal(false);

  private authService = inject(AuthService);
  private router = inject(Router);

  onSubmit(): void {
    if (this.form.valid) {
      const { email, password } = this.form.value;

      this.isSubmitting.set(true);

      if (!email || !password) return;
      this.authService.login(email, password).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.router.navigate(['/']);
        },
        error: () => {
          this.isSubmitting.set(false);
          this.form.setErrors({ invalidCredentials: true });
        },
      });
    }
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }
}
