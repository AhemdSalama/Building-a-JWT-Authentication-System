import { Component } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginData = { email: '', password: '' };
  errorMessage: String = '';

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  onLogin() {
    this.errorMessage = '';
    const { email, password } = this.loginData;
    this.authService.login(email, password).subscribe({
      next: (response) => {
        const token = response.token;
        localStorage.setItem('token', token);
        this.router.navigate(['/profile']);
      },
      error: (err) => {
        this.errorMessage = err.errors?.message || 'Login failed. Please try again.';
      },
    });
  }
}
