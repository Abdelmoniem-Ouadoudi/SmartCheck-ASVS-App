import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CategoryInfo } from '../../../models/asvs.model';
import { AuthService } from '../../../services/auth.service';

/**
 * ORGANISM: CategorySidebar
 * A vertical navigation sidebar with user info, logout, and category links.
 */
@Component({
  selector: 'app-category-sidebar',
  template: `
    <!-- Mobile hamburger button -->
    <button class="sidebar__hamburger" (click)="toggleSidebar()" [class.sidebar__hamburger--open]="sidebarOpen">
      <span class="material-icon">{{ sidebarOpen ? 'close' : 'menu' }}</span>
    </button>

    <!-- Mobile overlay -->
    <div class="sidebar__overlay" *ngIf="sidebarOpen" (click)="closeSidebar()"></div>

    <nav class="sidebar" [class.sidebar--open]="sidebarOpen">
      <!-- App branding -->
      <div class="sidebar__brand">
        <div class="sidebar__logo">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <div class="sidebar__brand-text">
          <span class="sidebar__brand-name">SmartCheck</span>
          <span class="sidebar__brand-sub">ASVS Assessment</span>
        </div>
      </div>

      <!-- User info -->
      <div class="sidebar__user">
        <div class="sidebar__user-avatar">
          <span class="material-icon">account_circle</span>
        </div>
        <div class="sidebar__user-info">
          <span class="sidebar__user-name">{{ currentUser }}</span>
          <button class="sidebar__logout-btn" (click)="onLogout()">
            <span class="material-icon" style="font-size:16px">logout</span> Sign out
          </button>
        </div>
      </div>

      <!-- Dashboard link -->
      <a class="sidebar__item sidebar__item--dashboard"
         [class.sidebar__item--active]="!activeSlug"
         (click)="categorySelect.emit(''); closeSidebar()">
        <span class="sidebar__item-icon material-icon">dashboard</span>
        <span class="sidebar__item-label">Dashboard</span>
      </a>

      <!-- Category section header -->
      <div class="sidebar__section-title">Categories</div>

      <!-- Category links -->
      <a *ngFor="let cat of categories"
         class="sidebar__item"
         [class.sidebar__item--active]="activeSlug === cat.slug"
         (click)="categorySelect.emit(cat.slug); closeSidebar()">
        <span class="sidebar__item-icon material-icon" [style.color]="cat.color">{{ cat.icon }}</span>
        <span class="sidebar__item-label">{{ cat.name }}</span>
        <span class="sidebar__item-count">{{ cat.itemCount }}</span>
      </a>
    </nav>
  `,
  styles: [`
    /* Hamburger button - hidden on desktop */
    .sidebar__hamburger {
      display: none;
      position: fixed;
      top: 12px;
      left: 12px;
      z-index: 200;
      width: 44px;
      height: 44px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #fff;
      color: #374151;
      cursor: pointer;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: all 0.2s;
    }
    .sidebar__hamburger:hover {
      background: #f3f4f6;
      color: #6366f1;
    }
    .sidebar__hamburger--open {
      background: #6366f1;
      color: #fff;
      border-color: #6366f1;
    }
    .sidebar__hamburger--open:hover {
      background: #4f46e5;
      color: #fff;
    }
    .sidebar__hamburger .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 24px;
      font-weight: normal;
      line-height: 1;
    }
    /* Mobile overlay */
    .sidebar__overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.4);
      backdrop-filter: blur(2px);
      z-index: 99;
      animation: fadeIn 0.2s ease;
    }
    .sidebar {
      width: 280px;
      height: 100vh;
      background: #fff;
      border-right: 1px solid #e5e7eb;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 100;
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    @media (max-width: 768px) {
      .sidebar__hamburger {
        display: flex;
      }
      .sidebar__overlay {
        display: block;
      }
      .sidebar {
        transform: translateX(-100%);
      }
      .sidebar.sidebar--open {
        transform: translateX(0);
        box-shadow: 4px 0 24px rgba(0,0,0,0.15);
      }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .sidebar__brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 20px 12px;
    }
    .sidebar__logo { flex-shrink: 0; }
    .sidebar__brand-text { display: flex; flex-direction: column; }
    .sidebar__brand-name {
      font-size: 1.05rem;
      font-weight: 800;
      color: #1f2937;
      letter-spacing: -0.02em;
    }
    .sidebar__brand-sub {
      font-size: 0.72rem;
      color: #9ca3af;
      letter-spacing: 0.02em;
    }

    /* User section */
    .sidebar__user {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 20px 16px;
      border-bottom: 1px solid #f3f4f6;
    }
    .sidebar__user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #eef2ff;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6366f1;
      flex-shrink: 0;
    }
    .sidebar__user-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
      min-width: 0;
    }
    .sidebar__user-name {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sidebar__logout-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      background: none;
      border: none;
      font-size: 0.72rem;
      color: #9ca3af;
      cursor: pointer;
      padding: 0;
      transition: color 0.15s;
    }
    .sidebar__logout-btn:hover { color: #ef4444; }

    .sidebar__section-title {
      padding: 16px 20px 8px;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #9ca3af;
    }
    .sidebar__item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 20px;
      cursor: pointer;
      transition: all 0.15s;
      text-decoration: none;
      border-left: 3px solid transparent;
    }
    .sidebar__item:hover { background: #f9fafb; }
    .sidebar__item--active {
      background: #eef2ff;
      border-left-color: #6366f1;
    }
    .sidebar__item--dashboard {
      margin: 8px 12px;
      border-radius: 10px;
      border-left: none;
      padding: 10px 12px;
    }
    .sidebar__item--dashboard.sidebar__item--active { background: #eef2ff; }
    .sidebar__item-icon { flex-shrink: 0; }
    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 20px; font-weight: normal; line-height: 1;
    }
    .sidebar__item-label {
      flex: 1;
      font-size: 0.88rem;
      font-weight: 500;
      color: #374151;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sidebar__item--active .sidebar__item-label {
      color: #4338ca;
      font-weight: 600;
    }
    .sidebar__item-count {
      font-size: 0.75rem;
      font-weight: 600;
      color: #9ca3af;
      background: #f3f4f6;
      padding: 2px 8px;
      border-radius: 10px;
    }
    .sidebar__item--active .sidebar__item-count {
      background: #c7d2fe;
      color: #4338ca;
    }
  `]
})
export class CategorySidebarComponent {
  @Input() categories: CategoryInfo[] = [];
  @Input() activeSlug: string = '';
  @Output() categorySelect = new EventEmitter<string>();

  currentUser = '';
  sidebarOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  /** Toggle sidebar on mobile */
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  /** Close sidebar (used by overlay click and after navigation) */
  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  /** Handle logout */
  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.closeSidebar();
  }
}
