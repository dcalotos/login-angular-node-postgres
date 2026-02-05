import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  // Validador personalizado para confirmar contraseña
  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  get username() {
    return this.registerForm.get('username');
  }

  get email() {
    return this.registerForm.get('email');
  }

  get password() {
    return this.registerForm.get('password');
  }

  get confirmPassword() {
    return this.registerForm.get('confirmPassword');
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const { username, email, password } = this.registerForm.value;

    this.http.post('http://localhost:3000/api/auth/register', { username, email, password })
      .subscribe({
        next: (response: any) => {
          console.log('Registro exitoso:', response);
          this.successMessage = 'Registro exitoso! Redirigiendo al login...';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error: HttpErrorResponse) => {
          this.isLoading = false;
          this.handleError(error);
        }
      });
  }

  private handleError(error: HttpErrorResponse): void {
    if (error.error && error.error.code) {
      switch (error.error.code) {
        case 'EMAIL_EXISTS':
          this.errorMessage = 'Este email ya está registrado';
          break;
        case 'USERNAME_EXISTS':
          this.errorMessage = 'Este nombre de usuario ya está en uso';
          break;
        case 'INVALID_EMAIL':
          this.errorMessage = 'Formato de email inválido';
          break;
        case 'PASSWORD_TOO_SHORT':
          this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
          break;
        case 'INVALID_USERNAME':
          this.errorMessage = 'El nombre de usuario debe tener entre 3 y 50 caracteres';
          break;
        case 'MISSING_FIELDS':
          this.errorMessage = 'Por favor, completa todos los campos';
          break;
        default:
          this.errorMessage = 'Error al registrar usuario. Inténtalo de nuevo.';
      }
    } else {
      this.errorMessage = 'Error de conexión. Verifica que el servidor esté activo.';
    }
  }
}
