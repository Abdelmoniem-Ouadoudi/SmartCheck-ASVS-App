import { Component, Input } from '@angular/core';

/**
 * ATOM: ProgressBar
 * Displays a horizontal progress/completion bar with percentage.
 * Usage: <app-progress-bar [value]="75" color="#22c55e"></app-progress-bar>
 */
@Component({
  selector: 'app-progress-bar',
  template: `
    <div class="progress-bar">
      <div class="progress-bar__track">
        <div
          class="progress-bar__fill"
          [style.width.%]="clampedValue"
          [style.background-color]="color">
        </div>
      </div>
      <span *ngIf="showLabel" class="progress-bar__label">{{ clampedValue | number:'1.0-1' }}%</span>
    </div>
  `,
  styles: [`
    .progress-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
    }
    .progress-bar__track {
      flex: 1;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
    }
    .progress-bar__fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.6s ease;
      min-width: 0;
    }
    .progress-bar__label {
      font-size: 0.8rem;
      font-weight: 600;
      color: #6b7280;
      min-width: 40px;
      text-align: right;
    }
  `]
})
export class ProgressBarComponent {
  /** Progress value (0-100) */
  @Input() value = 0;

  /** Bar fill color */
  @Input() color = '#6366f1';

  /** Whether to show the percentage label */
  @Input() showLabel = true;

  /** Clamp value between 0 and 100 */
  get clampedValue(): number {
    return Math.min(100, Math.max(0, this.value));
  }
}
