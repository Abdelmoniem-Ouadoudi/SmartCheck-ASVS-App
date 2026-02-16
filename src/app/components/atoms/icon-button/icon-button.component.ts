import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * ATOM: IconButton
 * A minimal icon button with optional tooltip text.
 * Usage: <app-icon-button icon="arrow_back" (clicked)="goBack()"></app-icon-button>
 */
@Component({
  selector: 'app-icon-button',
  template: `
    <button
      class="icon-button"
      [class.icon-button--active]="active"
      [title]="tooltip"
      (click)="clicked.emit()">
      <!-- Using Material Icons class name -->
      <span class="material-icon">{{ icon }}</span>
    </button>
  `,
  styles: [`
    .icon-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #fff;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 1.1rem;
    }
    .icon-button:hover {
      background: #f3f4f6;
      color: #4338ca;
      border-color: #c7d2fe;
    }
    .icon-button--active {
      background: #e0e7ff;
      color: #4338ca;
      border-color: #a5b4fc;
    }
    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 20px;
      font-weight: normal;
      line-height: 1;
    }
  `]
})
export class IconButtonComponent {
  /** Icon name (Material Symbols name) */
  @Input() icon = '';

  /** Tooltip text */
  @Input() tooltip = '';

  /** Whether this button is in active state */
  @Input() active = false;

  /** Click event */
  @Output() clicked = new EventEmitter<void>();
}
