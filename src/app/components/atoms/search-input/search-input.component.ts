import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * ATOM: SearchInput
 * A styled search input with an icon and debounced output.
 * Usage: <app-search-input placeholder="Search..." (searchChange)="onSearch($event)"></app-search-input>
 */
@Component({
  selector: 'app-search-input',
  template: `
    <div class="search-input">
      <!-- Search icon (SVG inline for zero dependencies) -->
      <svg class="search-input__icon" width="18" height="18" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>
      <input
        type="text"
        class="search-input__field"
        [placeholder]="placeholder"
        [value]="value"
        (input)="onInput($event)"
      />
      <!-- Clear button shown when there's a value -->
      <button *ngIf="value" class="search-input__clear" (click)="clear()">
        &times;
      </button>
    </div>
  `,
  styles: [`
    .search-input {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }
    .search-input__icon {
      position: absolute;
      left: 14px;
      color: #9ca3af;
      pointer-events: none;
    }
    .search-input__field {
      width: 100%;
      padding: 10px 36px 10px 42px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      font-size: 0.95rem;
      background: #fff;
      color: #1f2937;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .search-input__field:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }
    .search-input__field::placeholder {
      color: #9ca3af;
    }
    .search-input__clear {
      position: absolute;
      right: 10px;
      background: none;
      border: none;
      font-size: 1.25rem;
      color: #9ca3af;
      cursor: pointer;
      line-height: 1;
      padding: 2px 6px;
    }
    .search-input__clear:hover {
      color: #6b7280;
    }
  `]
})
export class SearchInputComponent {
  /** Placeholder text */
  @Input() placeholder = 'Search requirements...';

  /** Current value */
  @Input() value = '';

  /** Emits the current search text on each keystroke */
  @Output() searchChange = new EventEmitter<string>();

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.value = input.value;
    this.searchChange.emit(this.value);
  }

  clear(): void {
    this.value = '';
    this.searchChange.emit('');
  }
}
