import { Component } from '@angular/core';

/**
 * ATOM: Toast Notification
 * A global toast/snackbar that slides in from the top-right.
 * Shows API status messages (success/error/info).
 */
@Component({
  selector: 'app-toast',
  template: `
    <div class="toast-container">
      <div *ngFor="let toast of toasts; let i = index"
           class="toast"
           [class.toast--success]="toast.type === 'success'"
           [class.toast--error]="toast.type === 'error'"
           [class.toast--warning]="toast.type === 'warning'"
           [class.toast--info]="toast.type === 'info'">
        <div class="toast__icon-wrap">
          <span class="material-icon toast__icon">{{ getIcon(toast.type) }}</span>
        </div>
        <div class="toast__body">
          <p class="toast__title">{{ toast.title }}</p>
          <p class="toast__message" *ngIf="toast.message">{{ toast.message }}</p>
        </div>
        <button class="toast__close" (click)="dismiss(i)">
          <span class="material-icon">close</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 420px;
      width: calc(100% - 40px);
    }
    @media (max-width: 480px) {
      .toast-container {
        top: 12px;
        right: 12px;
        left: 12px;
        width: auto;
        max-width: none;
      }
    }
    .toast {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 12px;
      background: #fff;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
      border-left: 4px solid #6366f1;
      animation: slideIn 0.35s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }
    .toast--success { border-left-color: #22c55e; }
    .toast--error   { border-left-color: #ef4444; }
    .toast--warning { border-left-color: #f59e0b; }
    .toast--info    { border-left-color: #6366f1; }

    .toast__icon-wrap {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .toast--success .toast__icon-wrap { background: #f0fdf4; }
    .toast--error   .toast__icon-wrap { background: #fef2f2; }
    .toast--warning .toast__icon-wrap { background: #fffbeb; }
    .toast--info    .toast__icon-wrap { background: #eef2ff; }

    .toast__icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 22px;
      font-weight: normal;
      line-height: 1;
    }
    .toast--success .toast__icon { color: #22c55e; }
    .toast--error   .toast__icon { color: #ef4444; }
    .toast--warning .toast__icon { color: #f59e0b; }
    .toast--info    .toast__icon { color: #6366f1; }

    .toast__body { flex: 1; min-width: 0; }
    .toast__title {
      margin: 0;
      font-size: 0.88rem;
      font-weight: 700;
      color: #1f2937;
      line-height: 1.3;
    }
    .toast__message {
      margin: 4px 0 0;
      font-size: 0.8rem;
      color: #6b7280;
      line-height: 1.4;
    }
    .toast__close {
      flex-shrink: 0;
      background: none;
      border: none;
      cursor: pointer;
      padding: 2px;
      color: #9ca3af;
      transition: color 0.15s;
    }
    .toast__close:hover { color: #374151; }
    .toast__close .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 18px;
      font-weight: normal;
      line-height: 1;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(80px); }
      to   { opacity: 1; transform: translateX(0); }
    }
  `]
})
export class ToastComponent {
  toasts: { title: string; message?: string; type: 'success' | 'error' | 'warning' | 'info' }[] = [];

  getIcon(type: string): string {
    switch (type) {
      case 'success': return 'check_circle';
      case 'error':   return 'error';
      case 'warning': return 'warning';
      case 'info':    return 'info';
      default:        return 'info';
    }
  }

  show(title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration = 6000): void {
    const toast = { title, message, type };
    this.toasts.push(toast);

    if (duration > 0) {
      setTimeout(() => {
        const idx = this.toasts.indexOf(toast);
        if (idx !== -1) this.toasts.splice(idx, 1);
      }, duration);
    }
  }

  dismiss(index: number): void {
    this.toasts.splice(index, 1);
  }
}
