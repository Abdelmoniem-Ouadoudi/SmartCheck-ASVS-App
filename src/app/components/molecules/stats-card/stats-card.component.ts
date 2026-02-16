import { Component, Input } from '@angular/core';

/**
 * MOLECULE: StatsCard
 * A compact card showing a statistic with icon, value, and label.
 * Used in the dashboard grid for overview counts.
 */
@Component({
  selector: 'app-stats-card',
  template: `
    <div class="stats-card" [style.border-left-color]="color">
      <div class="stats-card__icon" [style.background-color]="color + '18'" [style.color]="color">
        <span class="material-icon">{{ icon }}</span>
      </div>
      <div class="stats-card__content">
        <div class="stats-card__value">{{ value }}</div>
        <div class="stats-card__label">{{ label }}</div>
      </div>
    </div>
  `,
  styles: [`
    .stats-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: #fff;
      border-radius: 14px;
      border: 1px solid #e5e7eb;
      border-left: 4px solid;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    @media (max-width: 640px) {\n      .stats-card {\n        padding: 14px 12px;\n        gap: 10px;\n        border-radius: 12px;\n      }\n      .stats-card__icon {\n        width: 38px;\n        height: 38px;\n        border-radius: 10px;\n      }\n      .material-icon {\n        font-size: 20px;\n      }\n      .stats-card__value {\n        font-size: 1.2rem;\n      }\n      .stats-card__label {\n        font-size: 0.72rem;\n      }\n    }
    @media (max-width: 480px) {
      .stats-card {
        padding: 14px;
        gap: 12px;
      }
      .stats-card__icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
      }
      .material-icon {
        font-size: 20px;
      }
      .stats-card__value {
        font-size: 1.25rem;
      }
      .stats-card__label {
        font-size: 0.78rem;
      }
    }
    .stats-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
    }
    .stats-card__icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      flex-shrink: 0;
    }
    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 24px;
      font-weight: normal;
      line-height: 1;
    }
    .stats-card__content {
      flex: 1;
    }
    .stats-card__value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1f2937;
      line-height: 1.2;
    }
    .stats-card__label {
      font-size: 0.85rem;
      color: #6b7280;
      margin-top: 2px;
    }
  `]
})
export class StatsCardComponent {
  /** Statistic value (e.g. "278") */
  @Input() value: string | number = '';

  /** Label describing the stat */
  @Input() label = '';

  /** Material icon name */
  @Input() icon = 'info';

  /** Accent color for the card */
  @Input() color = '#6366f1';
}
