import { Component, Input } from '@angular/core';
import { ASVSRequirement } from '../../../models/asvs.model';

/**
 * ORGANISM: RequirementList
 * Renders a scrollable list of RequirementCard molecules.
 * Handles the empty state when no results match filters.
 */
@Component({
  selector: 'app-requirement-list',
  template: `
    <!-- Empty state when no requirements match -->
    <div *ngIf="requirements.length === 0" class="empty-state">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" stroke-width="1.5">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>
      <h3>No requirements found</h3>
      <p>Try adjusting your search or filter criteria.</p>
    </div>

    <!-- List of requirement cards -->
    <div class="req-list" *ngIf="requirements.length > 0">
      <app-requirement-card
        *ngFor="let req of requirements; trackBy: trackById"
        [requirement]="req"
        [categoryKey]="categoryKey">
      </app-requirement-card>
    </div>
  `,
  styles: [`
    .req-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #9ca3af;
    }
    .empty-state h3 {
      margin: 16px 0 6px;
      font-size: 1.1rem;
      color: #6b7280;
    }
    .empty-state p {
      font-size: 0.9rem;
    }
  `]
})
export class RequirementListComponent {
  /** Array of requirements to render */
  @Input() requirements: ASVSRequirement[] = [];

  /** Category key passed down to cards for assessment tracking */
  @Input() categoryKey: string = '';

  /** TrackBy function for ngFor performance */
  trackById(index: number, item: ASVSRequirement): string {
    return item['#'];
  }
}
