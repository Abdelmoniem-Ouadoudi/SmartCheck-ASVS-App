import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AsvsDataService } from '../../../services/asvs-data.service';
import { CategoryInfo } from '../../../models/asvs.model';

/**
 * TEMPLATE: MainLayout
 * The application shell that contains the sidebar and main content area.
 * Manages navigation between dashboard and category views.
 */
@Component({
  selector: 'app-main-layout',
  template: `
    <!-- Sidebar navigation -->
    <app-category-sidebar
      [categories]="categories"
      [activeSlug]="activeSlug"
      (categorySelect)="onCategorySelect($event)">
    </app-category-sidebar>

    <!-- Main content area -->
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    :host {
      display: flex;
      min-height: 100vh;
    }
    .main-content {
      flex: 1;
      margin-left: 280px;
      padding: 32px 40px;
      background: #f9fafb;
      min-height: 100vh;
      transition: margin-left 0.3s ease;
    }
    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
        padding: 16px;
        padding-top: 64px;
      }
    }
    @media (max-width: 480px) {
      .main-content {
        padding: 12px;
        padding-top: 60px;
      }
    }
  `]
})
export class MainLayoutComponent implements OnInit {
  /** List of all ASVS categories */
  categories: CategoryInfo[] = [];

  /** Currently active category slug (empty = dashboard) */
  activeSlug = '';

  constructor(
    private asvsService: AsvsDataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load categories from the service
    this.categories = this.asvsService.getCategories();

    // Track active route to highlight sidebar
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((event) => {
      const url = (event as NavigationEnd).urlAfterRedirects;
      if (url === '/' || url === '/dashboard') {
        this.activeSlug = '';
      } else {
        // Extract slug from /category/:slug
        const match = url.match(/\/category\/(.+)/);
        this.activeSlug = match ? match[1] : '';
      }
    });
  }

  /** Navigate when a category is selected from the sidebar */
  onCategorySelect(slug: string): void {
    if (slug) {
      this.router.navigate(['/category', slug]);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}
