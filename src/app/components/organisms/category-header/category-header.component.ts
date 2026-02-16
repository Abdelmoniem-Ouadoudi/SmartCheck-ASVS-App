import { Component, Input } from '@angular/core';
import { CategoryInfo, AssessmentStats } from '../../../models/asvs.model';

/**
 * ORGANISM: CategoryHeader
 * Displays the header section for a category page with
 * the category name, icon, and live assessment statistics.
 */
@Component({
  selector: 'app-category-header',
  template: `
    <div class="cat-header" *ngIf="category">
      <div class="cat-header__top">
        <!-- Category icon -->
        <div class="cat-header__icon"
             [style.background-color]="category.color + '15'"
             [style.color]="category.color">
          <span class="material-icon">{{ category.icon }}</span>
        </div>

        <div class="cat-header__info">
          <h1 class="cat-header__title">{{ category.name }}</h1>
          <p class="cat-header__subtitle">
            {{ category.itemCount }} verification requirements &bull;
            ASVS Chapter {{ getCategoryNumber() }}
          </p>
        </div>
      </div>

      <!-- Stats badges row with live assessment data -->
      <div class="cat-header__stats">
        <div class="cat-header__stat-item">
          <span class="cat-header__stat-value">{{ category.itemCount }}</span>
          <span class="cat-header__stat-label">Total</span>
        </div>
        <div class="cat-header__stat-divider"></div>
        <div class="cat-header__stat-item cat-header__stat-item--pass">
          <span class="cat-header__stat-value">{{ stats?.passed || 0 }}</span>
          <span class="cat-header__stat-label">Passed</span>
        </div>
        <div class="cat-header__stat-divider"></div>
        <div class="cat-header__stat-item cat-header__stat-item--fail">
          <span class="cat-header__stat-value">{{ stats?.failed || 0 }}</span>
          <span class="cat-header__stat-label">Failed</span>
        </div>
        <div class="cat-header__stat-divider"></div>
        <div class="cat-header__stat-item cat-header__stat-item--na">
          <span class="cat-header__stat-value">{{ stats?.na || 0 }}</span>
          <span class="cat-header__stat-label">N/A</span>
        </div>
        <div class="cat-header__stat-divider"></div>
        <div class="cat-header__stat-item">
          <span class="cat-header__stat-value">{{ (stats?.percentage || 0) | number:'1.0-1' }}%</span>
          <span class="cat-header__stat-label">Compliance</span>
        </div>
        <div class="cat-header__progress">
          <app-progress-bar
            [value]="stats?.percentage || 0"
            [color]="getProgressColor(stats?.percentage || 0)"
            [showLabel]="false">
          </app-progress-bar>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cat-header {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 28px;
      margin-bottom: 24px;
    }
    .cat-header__top {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 20px;
    }
    .cat-header__icon {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 28px;
      font-weight: normal;
      line-height: 1;
    }
    .cat-header__info {
      flex: 1;
    }
    .cat-header__title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 800;
      color: #1f2937;
      letter-spacing: -0.02em;
    }
    .cat-header__subtitle {
      margin: 4px 0 0;
      font-size: 0.9rem;
      color: #6b7280;
    }
    .cat-header__stats {
      display: flex;
      align-items: center;
      gap: 20px;
      padding-top: 20px;
      border-top: 1px solid #f3f4f6;
      flex-wrap: wrap;
    }
    .cat-header__stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .cat-header__stat-value {
      font-size: 1.2rem;
      font-weight: 700;
      color: #1f2937;
    }
    .cat-header__stat-label {
      font-size: 0.75rem;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .cat-header__stat-divider {
      width: 1px;
      height: 32px;
      background: #e5e7eb;
    }
    .cat-header__stat-item--pass .cat-header__stat-value { color: #22c55e; }
    .cat-header__stat-item--fail .cat-header__stat-value { color: #ef4444; }
    .cat-header__stat-item--na .cat-header__stat-value { color: #9ca3af; }
    .cat-header__progress {
      flex: 1;
      max-width: 200px;
    }
    @media (max-width: 768px) {
      .cat-header {
        padding: 20px;
      }
      .cat-header__title {
        font-size: 1.25rem;
      }
      .cat-header__stats {
        gap: 14px;
        justify-content: center;
      }
      .cat-header__stat-divider {
        display: none;
      }
      .cat-header__stat-item {
        min-width: 60px;
      }
      .cat-header__progress {
        width: 100%;
        max-width: none;
        flex-basis: 100%;
      }
    }
    @media (max-width: 480px) {
      .cat-header {
        padding: 16px;
      }
      .cat-header__top {
        gap: 12px;
      }
      .cat-header__icon {
        width: 44px;
        height: 44px;
      }
      .material-icon {
        font-size: 22px;
      }
      .cat-header__title {
        font-size: 1.1rem;
      }
      .cat-header__subtitle {
        font-size: 0.8rem;
      }
    }
  `]
})
export class CategoryHeaderComponent {
  /** Category information object */
  @Input() category!: CategoryInfo;

  /** Live assessment stats */
  @Input() stats: AssessmentStats | undefined;

  /** Get progress bar color based on percentage */
  getProgressColor(percentage: number): string {
    if (percentage >= 80) return '#22c55e';
    if (percentage >= 50) return '#eab308';
    if (percentage > 0) return '#f97316';
    return '#d1d5db';
  }

  /** Extract chapter number from the first requirement ID */
  getCategoryNumber(): string {
    if (!this.category) return '';
    const categories = [
      'architecture', 'authentication', 'session-management',
      'access-control', 'input-validation', 'cryptography-at-rest',
      'error-handling-and-logging', 'data-protection', 'communication-security',
      'malicious-code', 'business-logic', 'files-and-resources',
      'api-and-web-service', 'configuration'
    ];
    const idx = categories.indexOf(this.category.slug);
    return idx >= 0 ? String(idx + 1) : '';
  }
}
