import { Component, Input } from '@angular/core';

/**
 * ATOM: Badge
 * A small label component for displaying ASVS levels, CWE IDs, etc.
 * Usage: <app-badge text="Level 1" variant="primary"></app-badge>
 */
@Component({
  selector: 'app-badge',
  template: `
    <span class="badge" [ngClass]="'badge--' + variant" [style.background-color]="customColor">
      {{ text }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.025em;
      white-space: nowrap;
    }
    .badge--primary { background: #e0e7ff; color: #4338ca; }
    .badge--success { background: #dcfce7; color: #16a34a; }
    .badge--warning { background: #fef3c7; color: #d97706; }
    .badge--danger  { background: #fee2e2; color: #dc2626; }
    .badge--info    { background: #e0f2fe; color: #0284c7; }
    .badge--neutral { background: #f3f4f6; color: #4b5563; }
    .badge--level1  { background: #dcfce7; color: #16a34a; }
    .badge--level2  { background: #fef3c7; color: #d97706; }
    .badge--level3  { background: #fee2e2; color: #dc2626; }
  `]
})
export class BadgeComponent {
  /** Text displayed inside the badge */
  @Input() text = '';

  /** Visual variant: primary, success, warning, danger, info, neutral, level1-3 */
  @Input() variant: string = 'primary';

  /** Optional custom background color (overrides variant) */
  @Input() customColor: string = '';
}
