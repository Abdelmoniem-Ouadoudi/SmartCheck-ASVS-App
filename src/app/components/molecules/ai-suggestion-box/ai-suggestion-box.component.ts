import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ASVSRequirement } from '../../../models/asvs.model';
import { AiGuideService } from '../../../services/ai-guide.service';
import { ToastComponent } from '../../atoms/toast/toast.component';

declare function require(name: string): any;
const marked = require('marked');

/**
 * MOLECULE: AiSuggestionBox
 * A slide-out panel that displays an AI-generated implementation guide
 * for a specific ASVS requirement. Renders Markdown as styled HTML.
 */
@Component({
  selector: 'app-ai-suggestion-box',
  template: `
    <!-- Backdrop overlay -->
    <div class="ai-backdrop" *ngIf="visible" (click)="onClose()"></div>

    <!-- Slide-out panel -->
    <div class="ai-panel" [class.ai-panel--visible]="visible">

      <!-- Panel Header -->
      <div class="ai-panel__header">
        <div class="ai-panel__title-row">
          <span class="ai-panel__icon material-icon">auto_awesome</span>
          <div>
            <h3 class="ai-panel__title">Implementation Guide</h3>
            <span class="ai-panel__subtitle" *ngIf="requirement">{{ requirement['#'] }} — {{ requirement.Area }}</span>
          </div>
        </div>
        <div class="ai-panel__actions">
          <button class="ai-panel__btn ai-panel__btn--copy"
                  *ngIf="rawMarkdown && !loading"
                  (click)="copyToClipboard()"
                  [title]="copied ? 'Copied!' : 'Copy Markdown'">
            <span class="material-icon">{{ copied ? 'check' : 'content_copy' }}</span>
            {{ copied ? 'Copied' : 'Copy' }}
          </button>
          <button class="ai-panel__btn ai-panel__btn--close" (click)="onClose()">
            <span class="material-icon">close</span>
          </button>
        </div>
      </div>

      <!-- Panel Body -->
      <div class="ai-panel__body">

        <!-- Loading State -->
        <div class="ai-panel__loading" *ngIf="loading">
          <div class="ai-spinner"></div>
          <p class="ai-panel__loading-text">Generating implementation guide...</p>
          <p class="ai-panel__loading-sub">Analyzing requirement {{ requirement['#'] }} with Groq AI</p>
        </div>

        <!-- Error State -->
        <div class="ai-panel__error" *ngIf="error && !loading">
          <span class="material-icon ai-panel__error-icon">error_outline</span>
          <p class="ai-panel__error-text">{{ error }}</p>
          <button class="ai-panel__btn ai-panel__btn--retry" (click)="fetchGuide()">
            <span class="material-icon">refresh</span> Retry
          </button>
        </div>

        <!-- Fallback banner (shown at top when using demo guide) -->
        <div class="ai-panel__fallback-banner" *ngIf="isFallback && !loading">
          <span class="material-icon">info</span>
          <span>Showing offline demo guide — AI API was unavailable</span>
        </div>

        <!-- Content State -->
        <div class="ai-panel__content"
             *ngIf="!loading && !error && renderedHtml"
             [innerHTML]="renderedHtml | safeHtml">
        </div>
      </div>
    </div>

    <!-- Toast notifications -->
    <app-toast #toast></app-toast>
  `,
  styles: [`
    /* ── Backdrop ─────────────────────────────── */
    .ai-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(2px);
      z-index: 998;
      animation: fadeIn 0.2s ease;
    }

    /* ── Panel ────────────────────────────────── */
    .ai-panel {
      position: fixed;
      top: 0;
      right: -520px;
      width: 500px;
      max-width: 90vw;
      height: 100vh;
      background: #ffffff;
      box-shadow: -4px 0 24px rgba(0, 0, 0, 0.12);
      z-index: 999;
      display: flex;
      flex-direction: column;
      transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    @media (max-width: 640px) {
      .ai-panel {
        width: 100vw;
        max-width: 100vw;
        right: -100vw;
      }
    }
    .ai-panel--visible {
      right: 0;
    }

    /* ── Header ───────────────────────────────── */
    .ai-panel__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%);
      flex-shrink: 0;
    }
    .ai-panel__title-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .ai-panel__icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 28px;
      font-weight: normal;
      line-height: 1;
      color: #6366f1;
    }
    .ai-panel__title {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: #1f2937;
    }
    .ai-panel__subtitle {
      font-size: 0.78rem;
      color: #6b7280;
      font-weight: 500;
    }
    .ai-panel__actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* ── Buttons ───────────────────────────────── */
    .ai-panel__btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
      font-family: inherit;
      transition: all 0.15s;
    }
    .ai-panel__btn .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 18px;
      font-weight: normal;
      line-height: 1;
    }
    .ai-panel__btn--copy {
      padding: 6px 12px;
      background: #eef2ff;
      color: #6366f1;
    }
    .ai-panel__btn--copy:hover {
      background: #e0e7ff;
    }
    .ai-panel__btn--close {
      padding: 6px;
      background: transparent;
      color: #6b7280;
    }
    .ai-panel__btn--close:hover {
      background: #f3f4f6;
      color: #1f2937;
    }
    .ai-panel__btn--retry {
      padding: 8px 16px;
      background: #6366f1;
      color: #fff;
      margin-top: 12px;
    }
    .ai-panel__btn--retry:hover {
      background: #4f46e5;
    }

    /* ── Body ──────────────────────────────────── */
    .ai-panel__body {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
    }

    /* ── Loading ───────────────────────────────── */
    .ai-panel__loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }
    .ai-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #e5e7eb;
      border-top-color: #6366f1;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin-bottom: 16px;
    }
    .ai-panel__loading-text {
      font-size: 0.95rem;
      font-weight: 600;
      color: #374151;
      margin: 0 0 4px;
    }
    .ai-panel__loading-sub {
      font-size: 0.82rem;
      color: #9ca3af;
      margin: 0;
    }

    /* ── Error ─────────────────────────────────── */
    .ai-panel__error {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }
    .ai-panel__error-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 48px;
      font-weight: normal;
      line-height: 1;
      color: #ef4444;
      margin-bottom: 12px;
    }
    .ai-panel__error-text {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 0;
      max-width: 360px;
      line-height: 1.5;
    }

    /* ── Markdown Content Styles ──────────────── */
    .ai-panel__content {
      font-size: 0.9rem;
      line-height: 1.7;
      color: #374151;
    }

    /* Headings */
    :host ::ng-deep .ai-panel__content h2 {
      font-size: 1.05rem;
      font-weight: 700;
      color: #1f2937;
      margin: 28px 0 12px;
      padding-bottom: 8px;
      border-bottom: 2px solid #eef2ff;
    }
    :host ::ng-deep .ai-panel__content h2:first-child {
      margin-top: 0;
    }
    :host ::ng-deep .ai-panel__content h3 {
      font-size: 0.95rem;
      font-weight: 600;
      color: #374151;
      margin: 20px 0 8px;
    }

    /* Paragraphs & Lists */
    :host ::ng-deep .ai-panel__content p {
      margin: 0 0 12px;
    }
    :host ::ng-deep .ai-panel__content ol,
    :host ::ng-deep .ai-panel__content ul {
      margin: 0 0 12px;
      padding-left: 20px;
    }
    :host ::ng-deep .ai-panel__content li {
      margin-bottom: 6px;
    }

    /* Inline code */
    :host ::ng-deep .ai-panel__content code {
      font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
      font-size: 0.82rem;
      background: #f3f4f6;
      color: #6366f1;
      padding: 2px 6px;
      border-radius: 4px;
    }

    /* Code blocks */
    :host ::ng-deep .ai-panel__content pre {
      background: #1e1e2e;
      color: #cdd6f4;
      border-radius: 10px;
      padding: 16px;
      overflow-x: auto;
      margin: 12px 0 16px;
      border: 1px solid #313244;
    }
    :host ::ng-deep .ai-panel__content pre code {
      background: transparent;
      color: inherit;
      padding: 0;
      font-size: 0.8rem;
      line-height: 1.6;
    }

    /* Strong & emphasis */
    :host ::ng-deep .ai-panel__content strong {
      font-weight: 700;
      color: #1f2937;
    }

    /* Blockquote */
    :host ::ng-deep .ai-panel__content blockquote {
      border-left: 3px solid #6366f1;
      margin: 12px 0;
      padding: 8px 16px;
      background: #f8fafc;
      color: #4b5563;
      border-radius: 0 8px 8px 0;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* ── Fallback Banner ──────────────────────── */
    .ai-panel__fallback-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      margin-bottom: 20px;
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border: 1px solid #fde68a;
      border-left: 4px solid #f59e0b;
      border-radius: 10px;
      font-size: 0.85rem;
      color: #92400e;
      font-weight: 600;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.15);
    }
    .ai-panel__fallback-banner .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 22px;
      font-weight: normal;
      line-height: 1;
      color: #f59e0b;
    }
  `]
})
export class AiSuggestionBoxComponent implements OnChanges {
  @Input() requirement!: ASVSRequirement;
  @Input() categoryName: string = '';
  @Input() visible: boolean = false;
  @Output() close = new EventEmitter<void>();

  @ViewChild('toast') toast!: ToastComponent;

  loading = false;
  error: string | null = null;
  rawMarkdown: string = '';
  renderedHtml: string = '';
  copied = false;
  isFallback = false;

  constructor(private aiGuideService: AiGuideService) {}

  ngOnChanges(changes: SimpleChanges): void {
    // When panel becomes visible, fetch the guide
    if (changes['visible'] && this.visible && this.requirement) {
      this.fetchGuide();
    }
  }

  /** Fetch the implementation guide from AI API */
  fetchGuide(): void {
    if (!this.requirement) return;

    this.loading = true;
    this.error = null;
    this.isFallback = false;

    this.aiGuideService.getImplementationGuide(this.requirement, this.categoryName)
      .subscribe({
        next: (markdown) => {
          this.rawMarkdown = markdown;
          this.renderedHtml = marked.parse(markdown) as string;
          this.loading = false;
          this.isFallback = false;
          if (this.toast) {
            this.toast.show(
              'Guide Generated',
              'AI implementation guide loaded successfully.',
              'success',
              4000
            );
          }
        },
        error: (err) => {
          // Show toast with the API error
          if (this.toast) {
            this.toast.show(
              'AI API Unavailable',
              err.message || 'Could not reach the AI service. Showing demo guide instead.',
              'warning',
              8000
            );
          }
          // Fall back to demo guide so the feature still works
          const fallback = this.aiGuideService.getFallbackGuide(this.requirement, this.categoryName);
          this.rawMarkdown = fallback;
          this.renderedHtml = marked.parse(fallback) as string;
          this.loading = false;
          this.error = null;
          this.isFallback = true;
        }
      });
  }

  /** Copy raw Markdown to clipboard */
  copyToClipboard(): void {
    navigator.clipboard.writeText(this.rawMarkdown).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    });
  }

  /** Close the panel */
  onClose(): void {
    this.close.emit();
  }
}
