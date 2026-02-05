import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  resetPasswordForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;
  token: string = '';
  tokenValid: boolean = false;
  checkingToken: boolean = true;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.resetPasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    // Obtener token de los query params
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (this.token) {
        this.validateToken();
      } else {
        this.errorMessage = 'Token no proporcionado';
        this.checkingToken = false;
      }
    });
  }

  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  validateToken(): void {
    this.http.get(`http://localhost:3000/api/auth/password-reset/validate/${this.token}`)
      .subscribe({
        next: (response: any) => {
          this.tokenValid = response.valid;
          this.checkingToken = false;
        },
        error: (error: HttpErrorResponse) => {
          this.checkingToken = false;
          this.tokenValid = false;
          if (error.error && error.error.code) {
            switch (error.error.code) {
              case 'INVALID_TOKEN':
                this.errorMessage = 'El token es inválido';
                break;
              case 'TOKEN_EXPIRED':
                this.errorMessage = 'El token ha expirado. Por favor, solicita uno nuevo.';
                break;
              case 'TOKEN_ALREADY_USED':
                this.errorMessage = 'Este token ya fue utilizado';
                break;
              default:
                this.errorMessage = 'Token inválido';
            }
          }
        }
      });
  }

  get newPassword() {
    return this.resetPasswordForm.get('newPassword');
  }

  get confirmPassword() {
    return this.resetPasswordForm.get('confirmPassword');
  }

  onSubmit(): void {
    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const { newPassword } = this.resetPasswordForm.value;

    this.http.post('http://localhost:3000/api/auth/password-reset/reset', { 
      token: this.token, 
      newPassword 
    }).subscribe({
      next: (response: any) => {
        console.log('Password reset successful:', response);
        this.successMessage = '¡Contraseña restablecida con éxito! Redirigiendo al login...';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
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
        case 'INVALID_TOKEN':
          this.errorMessage = 'El token es inválido';
          break;
        case 'TOKEN_EXPIRED':
          this.errorMessage = 'El token ha expirado';
          break;
        case 'TOKEN_ALREADY_USED':
          this.errorMessage = 'Este token ya fue utilizado';
          break;
        case 'PASSWORD_TOO_SHORT':
          this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
          break;
        default:
          this.errorMessage = 'Error al restablecer contraseña';
      }
    } else {
      this.errorMessage = 'Error de conexión. Verifica que el servidor esté activo.';
    }
  }
}
