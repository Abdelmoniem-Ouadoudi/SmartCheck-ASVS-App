import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

/**
 * PAGE: LoginPage
 * Simple login page with username/password authentication.
 */
@Component({
  selector: 'app-login-page',
  template: `
    <div class="login-wrapper">
      <div class="login-card">
        <!-- Logo & branding -->
        <div class="login-card__logo">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <h1 class="login-card__title">SmartCheck ASVS</h1>
        <p class="login-card__subtitle">Sign in to access the security assessment tool</p>

        <!-- Error message -->
        <div class="login-card__error" *ngIf="errorMessage">
          <span class="material-icon">error</span>
          {{ errorMessage }}
        </div>

        <!-- Login form -->
        <form class="login-form" (ngSubmit)="onSubmit()">
          <div class="login-form__group">
            <label class="login-form__label" for="username">Username</label>
            <div class="login-form__input-wrap">
              <span class="material-icon login-form__icon">person</span>
              <input
                id="username"
                type="text"
                class="login-form__input"
                placeholder="Enter your username"
                [(ngModel)]="username"
                name="username"
                autocomplete="username"
                required
              />
            </div>
          </div>

          <div class="login-form__group">
            <label class="login-form__label" for="password">Password</label>
            <div class="login-form__input-wrap">
              <span class="material-icon login-form__icon">lock</span>
              <input
                id="password"
                [type]="showPassword ? 'text' : 'password'"
                class="login-form__input"
                placeholder="Enter your password"
                [(ngModel)]="password"
                name="password"
                autocomplete="current-password"
                required
              />
              <button type="button" class="login-form__toggle" (click)="showPassword = !showPassword">
                <span class="material-icon">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
          </div>

          <button type="submit" class="login-form__submit" [disabled]="loading">
            <span *ngIf="loading" class="login-form__spinner"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <!-- Demo accounts -->
        <div class="login-card__demo">
          <p class="login-card__demo-title">Demo Accounts</p>
          <div class="login-card__demo-list">
            <button class="login-card__demo-btn" (click)="fillDemo('admin', 'admin')">
              <span class="material-icon">admin_panel_settings</span>
              admin / admin
            </button>
            <button class="login-card__demo-btn" (click)="fillDemo('developer', 'dev123')">
              <span class="material-icon">code</span>
              developer / dev123
            </button>
            <button class="login-card__demo-btn" (click)="fillDemo('auditor', 'audit123')">
              <span class="material-icon">verified_user</span>
              auditor / audit123
            </button>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <p class="login-footer">OWASP Application Security Verification Standard v4.0</p>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #eef2ff 0%, #f9fafb 50%, #faf5ff 100%);
      padding: 20px;
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 20px;
      padding: 40px 36px;
      box-shadow: 0 4px 24px rgba(99, 102, 241, 0.08);
      text-align: center;
    }
    @media (max-width: 480px) {
      .login-card {
        padding: 28px 20px;
        border-radius: 16px;
      }
      .login-card__title {
        font-size: 1.3rem;
      }
      .login-card__subtitle {
        font-size: 0.82rem;
      }
    }

    .login-card__logo {
      margin-bottom: 16px;
    }

    .login-card__title {
      font-size: 1.5rem;
      font-weight: 800;
      color: #1f2937;
      letter-spacing: -0.02em;
      margin: 0;
    }

    .login-card__subtitle {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 6px 0 28px;
    }

    .login-card__error {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: #fee2e2;
      border: 1px solid #fecaca;
      border-radius: 10px;
      color: #dc2626;
      font-size: 0.85rem;
      margin-bottom: 16px;
      text-align: left;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      text-align: left;
    }

    .login-form__group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .login-form__label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
    }

    .login-form__input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .login-form__icon {
      position: absolute;
      left: 12px;
      color: #9ca3af;
      pointer-events: none;
    }

    .login-form__input {
      width: 100%;
      padding: 11px 40px 11px 40px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      font-size: 0.95rem;
      color: #1f2937;
      background: #fff;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .login-form__input:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .login-form__toggle {
      position: absolute;
      right: 8px;
      background: none;
      border: none;
      cursor: pointer;
      color: #9ca3af;
      padding: 4px;
      display: flex;
    }

    .login-form__toggle:hover {
      color: #6b7280;
    }

    .login-form__submit {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 12px;
      background: #6366f1;
      color: #fff;
      border: none;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s, transform 0.1s;
      margin-top: 4px;
    }

    .login-form__submit:hover {
      background: #4f46e5;
    }

    .login-form__submit:active {
      transform: scale(0.98);
    }

    .login-form__submit:disabled {
      background: #a5b4fc;
      cursor: not-allowed;
    }

    .login-form__spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .login-card__demo {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #f3f4f6;
    }

    .login-card__demo-title {
      font-size: 0.75rem;
      font-weight: 600;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 10px;
    }

    .login-card__demo-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .login-card__demo-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 12px;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      font-size: 0.82rem;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.15s;
      font-family: 'JetBrains Mono', monospace;
    }

    .login-card__demo-btn:hover {
      background: #eef2ff;
      border-color: #c7d2fe;
      color: #4338ca;
    }

    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 20px;
      font-weight: normal;
      line-height: 1;
    }

    .login-footer {
      margin-top: 20px;
      font-size: 0.78rem;
      color: #9ca3af;
    }
  `]
})
export class LoginPageComponent {
  username = '';
  password = '';
  showPassword = false;
  errorMessage = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // If already logged in, redirect to dashboard
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  /** Fill demo credentials */
  fillDemo(user: string, pass: string): void {
    this.username = user;
    this.password = pass;
    this.errorMessage = '';
  }

  /** Handle form submission */
  onSubmit(): void {
    this.errorMessage = '';

    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter both username and password';
      return;
    }

    this.loading = true;

    // Simulate network delay
    setTimeout(() => {
      const result = this.authService.login(this.username, this.password);
      this.loading = false;

      if (result.success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.errorMessage = result.message;
      }
    }, 600);
  }
}
