import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CategoryInfo } from '../../../models/asvs.model';

/**
 * ORGANISM: DashboardGrid
 * A responsive grid of category cards shown on the dashboard.
 * Each card is clickable and displays category statistics.
 */
@Component({
  selector: 'app-dashboard-grid',
  template: `
    <div class="dashboard-grid">
      <div
        *ngFor="let cat of categories"
        class="cat-card"
        (click)="categoryClick.emit(cat.slug)">

        <!-- Card header with icon -->
        <div class="cat-card__header">
          <div class="cat-card__icon" [style.background-color]="cat.color + '15'" [style.color]="cat.color">
            <span class="material-icon">{{ cat.icon }}</span>
          </div>
          <div class="cat-card__arrow">→</div>
        </div>

        <!-- Category name -->
        <h3 class="cat-card__name">{{ cat.name }}</h3>

        <!-- Stats row -->
        <div class="cat-card__stats">
          <span class="cat-card__stat">
            <strong>{{ cat.itemCount }}</strong> requirements
          </span>
          <span class="cat-card__stat">
            <strong>{{ cat.validCount }}</strong> valid
          </span>
        </div>

        <!-- Progress bar -->
        <app-progress-bar
          [value]="cat.percentage"
          [color]="cat.color"
          [showLabel]="true">
        </app-progress-bar>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }
    @media (max-width: 640px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
        gap: 14px;
      }
    }
    @media (max-width: 480px) {
      .cat-card {
        padding: 18px;
        gap: 12px;
      }
    }
    .cat-card {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 24px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .cat-card:hover {
      border-color: #c7d2fe;
      box-shadow: 0 8px 24px rgba(99, 102, 241, 0.1);
      transform: translateY(-3px);
    }
    .cat-card__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .cat-card__icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 24px;
      font-weight: normal;
      line-height: 1;
    }
    .cat-card__arrow {
      font-size: 1.2rem;
      color: #d1d5db;
      transition: color 0.2s, transform 0.2s;
    }
    .cat-card:hover .cat-card__arrow {
      color: #6366f1;
      transform: translateX(4px);
    }
    .cat-card__name {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: #1f2937;
    }
    .cat-card__stats {
      display: flex;
      gap: 16px;
    }
    .cat-card__stat {
      font-size: 0.82rem;
      color: #6b7280;
    }
    .cat-card__stat strong {
      color: #374151;
    }
  `]
})
export class DashboardGridComponent {
  /** All categories data */
  @Input() categories: CategoryInfo[] = [];

  /** Emits the slug of the clicked category */
  @Output() categoryClick = new EventEmitter<string>();
}
