import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  resetLink: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get email() {
    return this.forgotPasswordForm.get('email');
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.resetLink = '';

    this.http.post('http://localhost:3000/api/auth/password-reset/request', this.forgotPasswordForm.value)
      .subscribe({
        next: (response: any) => {
          console.log('Password reset requested:', response);
          this.successMessage = 'Si el email existe, se ha enviado un enlace de recuperación.';
          this.isLoading = false;
          
          // En desarrollo, mostramos el link
          if (response.resetLink) {
            this.resetLink = response.resetLink;
          }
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
        case 'MISSING_EMAIL':
          this.errorMessage = 'Por favor, ingresa tu email';
          break;
        default:
          this.errorMessage = 'Error al procesar la solicitud. Inténtalo de nuevo.';
      }
    } else {
      this.errorMessage = 'Error de conexión. Verifica que el servidor esté activo.';
    }
  }
}
