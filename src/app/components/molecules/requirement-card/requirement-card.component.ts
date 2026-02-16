import { Component, Input, OnInit } from '@angular/core';
import { ASVSRequirement, AssessmentStatus } from '../../../models/asvs.model';
import { AssessmentService } from '../../../services/assessment.service';

/**
 * MOLECULE: RequirementCard
 * Displays a single ASVS verification requirement with assessment controls.
 * Includes tri-state toggle (Pass/Fail/N/A) and developer notes field.
 */
@Component({
  selector: 'app-requirement-card',
  template: `
    <div class="req-card"
         [class.req-card--expanded]="expanded"
         [class.req-card--pass]="currentStatus === 'pass'"
         [class.req-card--fail]="currentStatus === 'fail'"
         [class.req-card--na]="currentStatus === 'na'">

      <!-- Card Header: Status indicator + ID + Area + Badges -->
      <div class="req-card__header" (click)="expanded = !expanded">
        <!-- Status dot indicator -->
        <div class="req-card__status-dot"
             [class.req-card__status-dot--pass]="currentStatus === 'pass'"
             [class.req-card__status-dot--fail]="currentStatus === 'fail'"
             [class.req-card__status-dot--na]="currentStatus === 'na'">
        </div>

        <div class="req-card__id">{{ requirement['#'] }}</div>
        <div class="req-card__meta">
          <span class="req-card__area">{{ requirement.Area }}</span>
          <div class="req-card__badges">
            <app-badge
              [text]="'L' + requirement['ASVS Level']"
              [variant]="getLevelVariant(requirement['ASVS Level'])">
            </app-badge>
            <app-badge
              *ngIf="requirement.CWE"
              [text]="'CWE-' + requirement.CWE"
              variant="info">
            </app-badge>
            <app-badge
              *ngIf="requirement.NIST"
              [text]="'NIST ' + requirement.NIST"
              variant="neutral">
            </app-badge>
            <!-- Status badge -->
            <app-badge
              *ngIf="currentStatus !== 'none'"
              [text]="getStatusLabel(currentStatus)"
              [variant]="getStatusVariant(currentStatus)">
            </app-badge>
          </div>
        </div>
        <span class="req-card__chevron">{{ expanded ? '▲' : '▼' }}</span>
      </div>

      <!-- Card Body: Description + Assessment Controls -->
      <div class="req-card__body" *ngIf="expanded">
        <p class="req-card__description">{{ requirement['Verification Requirement'] }}</p>

        <!-- How to Implement Button -->
        <button class="implement-btn" (click)="showAiPanel = true; $event.stopPropagation()">
          <span class="material-icon">lightbulb</span>
          How to implement
        </button>

        <!-- AI Suggestion Panel -->
        <app-ai-suggestion-box
          [requirement]="requirement"
          [categoryName]="categoryKey"
          [visible]="showAiPanel"
          (close)="showAiPanel = false">
        </app-ai-suggestion-box>

        <!-- Assessment Toggle Buttons -->
        <div class="req-card__assessment">
          <div class="req-card__toggles">
            <button class="toggle-btn toggle-btn--pass"
                    [class.toggle-btn--active]="currentStatus === 'pass'"
                    (click)="setStatus('pass'); $event.stopPropagation()">
              <span class="material-icon">check_circle</span> Pass
            </button>
            <button class="toggle-btn toggle-btn--fail"
                    [class.toggle-btn--active]="currentStatus === 'fail'"
                    (click)="setStatus('fail'); $event.stopPropagation()">
              <span class="material-icon">cancel</span> Fail
            </button>
            <button class="toggle-btn toggle-btn--na"
                    [class.toggle-btn--active]="currentStatus === 'na'"
                    (click)="setStatus('na'); $event.stopPropagation()">
              <span class="material-icon">remove_circle</span> N/A
            </button>
            <button class="toggle-btn toggle-btn--clear"
                    *ngIf="currentStatus !== 'none'"
                    (click)="setStatus('none'); $event.stopPropagation()"
                    title="Clear assessment">
              <span class="material-icon">restart_alt</span>
            </button>
          </div>

          <!-- Notes section -->
          <div class="req-card__notes">
            <label class="req-card__notes-label" (click)="$event.stopPropagation()">
              <span class="material-icon">note</span> Developer Notes
            </label>
            <textarea
              class="req-card__notes-input"
              [value]="currentNotes"
              (input)="onNotesChange($event)"
              (click)="$event.stopPropagation()"
              placeholder="Add evidence, implementation details, or reasons..."
              rows="2">
            </textarea>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .req-card {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      transition: all 0.2s;
      overflow: hidden;
      border-left: 4px solid transparent;
    }
    .req-card--pass { border-left-color: #22c55e; }
    .req-card--fail { border-left-color: #ef4444; }
    .req-card--na   { border-left-color: #9ca3af; }
    .req-card:hover {
      border-color: #c7d2fe;
      box-shadow: 0 2px 8px rgba(99, 102, 241, 0.08);
    }
    .req-card--pass:hover { border-left-color: #22c55e; }
    .req-card--fail:hover { border-left-color: #ef4444; }
    .req-card--na:hover   { border-left-color: #9ca3af; }
    .req-card--expanded {
      border-color: #a5b4fc;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.1);
    }
    .req-card--expanded.req-card--pass { border-left-color: #22c55e; }
    .req-card--expanded.req-card--fail { border-left-color: #ef4444; }
    .req-card--expanded.req-card--na   { border-left-color: #9ca3af; }

    .req-card__header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 18px;
      cursor: pointer;
      user-select: none;
    }

    .req-card__status-dot {
      flex-shrink: 0;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #e5e7eb;
      margin-top: 6px;
    }
    .req-card__status-dot--pass { background: #22c55e; }
    .req-card__status-dot--fail { background: #ef4444; }
    .req-card__status-dot--na   { background: #9ca3af; }

    .req-card__id {
      flex-shrink: 0;
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
      font-size: 0.85rem;
      font-weight: 700;
      color: #6366f1;
      background: #eef2ff;
      padding: 4px 10px;
      border-radius: 8px;
      min-width: 60px;
      text-align: center;
    }
    .req-card__meta { flex: 1; min-width: 0; }
    .req-card__area {
      display: block;
      font-size: 0.9rem;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 6px;
    }
    .req-card__badges { display: flex; flex-wrap: wrap; gap: 6px; }
    .req-card__chevron {
      flex-shrink: 0;
      font-size: 0.7rem;
      color: #9ca3af;
      margin-top: 4px;
    }
    .req-card__body {
      padding: 0 18px 16px 56px;
      animation: fadeIn 0.2s ease;
    }
    @media (max-width: 768px) {
      .req-card__header {
        padding: 12px 14px;
        gap: 8px;
      }
      .req-card__body {
        padding: 0 14px 14px 14px;
      }
      .req-card__id {
        font-size: 0.78rem;
        padding: 3px 8px;
        min-width: 52px;
      }
      .req-card__area {
        font-size: 0.82rem;
      }
    }
    @media (max-width: 480px) {
      .req-card__header {
        flex-wrap: wrap;
        padding: 10px 12px;
      }
      .req-card__meta {
        flex-basis: calc(100% - 28px);
        order: 3;
      }
      .req-card__chevron {
        margin-left: auto;
      }
      .req-card__badges {
        gap: 4px;
      }
      .toggle-btn {
        padding: 6px 10px;
        font-size: 0.78rem;
      }
    }
    .req-card__description {
      font-size: 0.9rem;
      line-height: 1.6;
      color: #4b5563;
      margin: 0 0 14px;
    }

    /* Assessment controls */
    .req-card__assessment {
      border-top: 1px solid #f3f4f6;
      padding-top: 14px;
    }
    .req-card__toggles {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      background: #fff;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;
    }
    .toggle-btn .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 18px;
      font-weight: normal;
      line-height: 1;
    }
    .toggle-btn--pass { color: #16a34a; }
    .toggle-btn--pass:hover { background: #f0fdf4; border-color: #86efac; }
    .toggle-btn--pass.toggle-btn--active {
      background: #22c55e; color: #fff; border-color: #22c55e;
    }
    .toggle-btn--fail { color: #dc2626; }
    .toggle-btn--fail:hover { background: #fef2f2; border-color: #fca5a5; }
    .toggle-btn--fail.toggle-btn--active {
      background: #ef4444; color: #fff; border-color: #ef4444;
    }
    .toggle-btn--na { color: #6b7280; }
    .toggle-btn--na:hover { background: #f9fafb; border-color: #d1d5db; }
    .toggle-btn--na.toggle-btn--active {
      background: #6b7280; color: #fff; border-color: #6b7280;
    }
    .toggle-btn--clear {
      color: #9ca3af;
      padding: 7px 10px;
    }
    .toggle-btn--clear:hover { background: #f3f4f6; color: #6b7280; }

    /* Notes */
    .req-card__notes { display: flex; flex-direction: column; gap: 6px; }
    .req-card__notes-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .req-card__notes-label .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 16px;
      font-weight: normal;
      line-height: 1;
    }
    .req-card__notes-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      font-size: 0.85rem;
      font-family: inherit;
      color: #374151;
      resize: vertical;
      min-height: 44px;
      transition: border-color 0.2s;
      line-height: 1.5;
    }
    .req-card__notes-input:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }
    .req-card__notes-input::placeholder { color: #9ca3af; }

    /* Implement button */
    .implement-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      margin-bottom: 14px;
      background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%);
      color: #6366f1;
      border: 1px solid #c7d2fe;
      border-radius: 8px;
      font-size: 0.84rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.2s;
    }
    .implement-btn:hover {
      background: linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%);
      border-color: #a5b4fc;
      box-shadow: 0 2px 8px rgba(99, 102, 241, 0.15);
    }
    .implement-btn .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 20px;
      font-weight: normal;
      line-height: 1;
      color: #6366f1;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-4px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class RequirementCardComponent implements OnInit {
  @Input() requirement!: ASVSRequirement;
  @Input() categoryKey: string = '';

  expanded = false;
  showAiPanel = false;
  currentStatus: AssessmentStatus = 'none';
  currentNotes: string = '';

  private notesTimeout: any;

  constructor(private assessmentService: AssessmentService) {}

  ngOnInit(): void {
    this.currentStatus = this.assessmentService.getStatus(this.requirement['#']);
    this.currentNotes = this.assessmentService.getNotes(this.requirement['#']);
  }

  /** Toggle or set assessment status */
  setStatus(status: AssessmentStatus): void {
    // Toggle off if same status clicked again
    if (this.currentStatus === status) {
      this.currentStatus = 'none';
    } else {
      this.currentStatus = status;
    }
    this.assessmentService.setStatus(this.requirement['#'], this.categoryKey, this.currentStatus);
  }

  /** Debounced notes save */
  onNotesChange(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.currentNotes = value;
    clearTimeout(this.notesTimeout);
    this.notesTimeout = setTimeout(() => {
      this.assessmentService.setNotes(this.requirement['#'], this.categoryKey, this.currentNotes);
    }, 500);
  }

  /** Map ASVS level to badge variant */
  getLevelVariant(level: string): string {
    switch (level) {
      case '1': return 'level1';
      case '2': return 'level2';
      case '3': return 'level3';
      default:  return 'neutral';
    }
  }

  /** Map status to display label */
  getStatusLabel(status: AssessmentStatus): string {
    switch (status) {
      case 'pass': return 'PASS';
      case 'fail': return 'FAIL';
      case 'na':   return 'N/A';
      default:     return '';
    }
  }

  /** Map status to badge variant */
  getStatusVariant(status: AssessmentStatus): string {
    switch (status) {
      case 'pass': return 'success';
      case 'fail': return 'danger';
      case 'na':   return 'neutral';
      default:     return 'neutral';
    }
  }
}
