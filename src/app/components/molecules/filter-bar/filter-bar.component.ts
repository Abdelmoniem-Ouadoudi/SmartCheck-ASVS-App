import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * MOLECULE: FilterBar
 * A horizontal bar with dropdown filters for Level and Area.
 * Composed of native select elements with styled wrappers.
 */
@Component({
  selector: 'app-filter-bar',
  template: `
    <div class="filter-bar">
      <!-- Level filter dropdown -->
      <div class="filter-bar__group">
        <label class="filter-bar__label">Level</label>
        <select
          class="filter-bar__select"
          [value]="selectedLevel"
          (change)="onLevelChange($event)">
          <option value="">All Levels</option>
          <option *ngFor="let level of levels" [value]="level">Level {{ level }}</option>
        </select>
      </div>

      <!-- Area filter dropdown -->
      <div class="filter-bar__group" *ngIf="areas.length > 0">
        <label class="filter-bar__label">Area</label>
        <select
          class="filter-bar__select"
          [value]="selectedArea"
          (change)="onAreaChange($event)">
          <option value="">All Areas</option>
          <option *ngFor="let area of areas" [value]="area">{{ area }}</option>
        </select>
      </div>

      <!-- Result count -->
      <div class="filter-bar__count">
        <span class="filter-bar__count-number">{{ resultCount }}</span> requirements
      </div>
    </div>
  `,
  styles: [`
    .filter-bar {
      display: flex;
      align-items: flex-end;
      gap: 16px;
      flex-wrap: wrap;
    }
    .filter-bar__group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .filter-bar__label {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .filter-bar__select {
      padding: 8px 32px 8px 12px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      font-size: 0.9rem;
      color: #1f2937;
      background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M6 8L1 3h10z' fill='%236b7280'/%3E%3C/svg%3E") no-repeat right 10px center;
      appearance: none;
      cursor: pointer;
      min-width: 160px;
      transition: border-color 0.2s;
    }
    .filter-bar__select:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }
    .filter-bar__count {
      margin-left: auto;
      font-size: 0.9rem;
      color: #6b7280;
      padding: 8px 0;
    }
    .filter-bar__count-number {
      font-weight: 700;
      color: #4338ca;
    }
    @media (max-width: 768px) {
      .filter-bar {
        gap: 12px;
      }
      .filter-bar__select {
        min-width: 130px;
      }
    }
    @media (max-width: 480px) {
      .filter-bar {
        flex-direction: column;
        align-items: stretch;
      }
      .filter-bar__group {
        width: 100%;
      }
      .filter-bar__select {
        width: 100%;
        min-width: unset;
      }
      .filter-bar__count {
        margin-left: 0;
        text-align: center;
      }
    }
  `]
})
export class FilterBarComponent {
  /** Available ASVS levels */
  @Input() levels: string[] = ['1', '2', '3'];

  /** Available area names for the current category */
  @Input() areas: string[] = [];

  /** Currently selected level */
  @Input() selectedLevel = '';

  /** Currently selected area */
  @Input() selectedArea = '';

  /** Total number of filtered results */
  @Input() resultCount = 0;

  /** Emits when the level filter changes */
  @Output() levelChange = new EventEmitter<string>();

  /** Emits when the area filter changes */
  @Output() areaChange = new EventEmitter<string>();

  onLevelChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.levelChange.emit(value);
  }

  onAreaChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.areaChange.emit(value);
  }
}
