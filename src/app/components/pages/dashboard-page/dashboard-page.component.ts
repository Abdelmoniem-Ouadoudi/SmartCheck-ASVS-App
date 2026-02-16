import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AsvsDataService } from '../../../services/asvs-data.service';
import { AssessmentService } from '../../../services/assessment.service';
import { ExportService } from '../../../services/export.service';
import { CategoryInfo, ASVSResult, AssessmentStats } from '../../../models/asvs.model';

/**
 * PAGE: DashboardPage
 * The main dashboard view showing live ASVS assessment progress.
 * Includes export buttons and real-time compliance tracking.
 */
@Component({
  selector: 'app-dashboard-page',
  template: `
    <div class="dashboard">
      <!-- Page title + Export buttons -->
      <div class="dashboard__header">
        <div class="dashboard__header-text">
          <h1 class="dashboard__title">OWASP ASVS Dashboard</h1>
          <p class="dashboard__subtitle">
            Application Security Verification Standard v4.0 &mdash;
            {{ totalRequirements }} verification requirements across {{ categories.length }} categories
          </p>
        </div>
        <div class="dashboard__actions">
          <button class="export-btn export-btn--csv" (click)="exportCSV()">
            <span class="material-icon">table_chart</span> Export CSV
          </button>
          <button class="export-btn export-btn--pdf" (click)="exportPDF()">
            <span class="material-icon">picture_as_pdf</span> Export PDF
          </button>
        </div>
      </div>

      <!-- Overview stats row (live from assessment) -->
      <div class="dashboard__stats">
        <app-stats-card
          [value]="totalRequirements"
          label="Total Requirements"
          icon="checklist"
          color="#6366f1">
        </app-stats-card>
        <app-stats-card
          [value]="overallStats.passed"
          label="Passed"
          icon="check_circle"
          color="#22c55e">
        </app-stats-card>
        <app-stats-card
          [value]="overallStats.failed"
          label="Failed"
          icon="cancel"
          color="#ef4444">
        </app-stats-card>
        <app-stats-card
          [value]="overallStats.percentage + '%'"
          label="Overall Compliance"
          icon="speed"
          color="#f97316">
        </app-stats-card>
      </div>

      <!-- Assessment Progress Summary -->
      <div class="dashboard__progress-summary">
        <div class="progress-summary__bar">
          <div class="progress-summary__segment progress-summary__segment--pass"
               [style.width.%]="getSegmentWidth('pass')"></div>
          <div class="progress-summary__segment progress-summary__segment--fail"
               [style.width.%]="getSegmentWidth('fail')"></div>
          <div class="progress-summary__segment progress-summary__segment--na"
               [style.width.%]="getSegmentWidth('na')"></div>
        </div>
        <div class="progress-summary__legend">
          <span class="progress-summary__item">
            <span class="progress-summary__dot progress-summary__dot--pass"></span>
            Pass: {{ overallStats.passed }}
          </span>
          <span class="progress-summary__item">
            <span class="progress-summary__dot progress-summary__dot--fail"></span>
            Fail: {{ overallStats.failed }}
          </span>
          <span class="progress-summary__item">
            <span class="progress-summary__dot progress-summary__dot--na"></span>
            N/A: {{ overallStats.na }}
          </span>
          <span class="progress-summary__item">
            <span class="progress-summary__dot progress-summary__dot--unreviewed"></span>
            Unreviewed: {{ overallStats.unreviewed }}
          </span>
        </div>
      </div>

      <!-- Compliance Overview Table (live) -->
      <div class="dashboard__results">
        <h2 class="dashboard__section-title">Compliance by Category</h2>
        <div class="results-table">
          <div class="results-table__header">
            <span>Category</span>
            <span>Pass</span>
            <span>Fail</span>
            <span>N/A</span>
            <span>Total</span>
            <span>Compliance</span>
          </div>
          <div *ngFor="let cat of liveCategories"
               class="results-table__row"
               (click)="onCategoryClick(cat.slug)"
               style="cursor: pointer;">
            <span class="results-table__category">
              <span class="material-icon" [style.color]="cat.color" style="font-size:18px; vertical-align: middle; margin-right: 6px;">{{ cat.icon }}</span>
              {{ cat.name }}
            </span>
            <div class="results-table__mobile-stats">
              <span class="results-table__stat-chip results-table__stat-chip--pass">
                <span class="results-table__stat-label">Pass</span> {{ getCatStats(cat.key).passed }}
              </span>
              <span class="results-table__stat-chip results-table__stat-chip--fail">
                <span class="results-table__stat-label">Fail</span> {{ getCatStats(cat.key).failed }}
              </span>
              <span class="results-table__stat-chip results-table__stat-chip--na">
                <span class="results-table__stat-label">N/A</span> {{ getCatStats(cat.key).na }}
              </span>
              <span class="results-table__stat-chip results-table__stat-chip--total">
                <span class="results-table__stat-label">Total</span> {{ cat.itemCount }}
              </span>
            </div>
            <span class="results-table__valid results-table__desktop-only" style="color:#22c55e">{{ getCatStats(cat.key).passed }}</span>
            <span class="results-table__valid results-table__desktop-only" style="color:#ef4444">{{ getCatStats(cat.key).failed }}</span>
            <span class="results-table__valid results-table__desktop-only" style="color:#9ca3af">{{ getCatStats(cat.key).na }}</span>
            <span class="results-table__total results-table__desktop-only">{{ cat.itemCount }}</span>
            <span class="results-table__percentage">
              <app-progress-bar
                [value]="getCatStats(cat.key).percentage"
                [color]="getProgressColor(getCatStats(cat.key).percentage)"
                [showLabel]="true">
              </app-progress-bar>
            </span>
          </div>
        </div>
      </div>

      <!-- Category grid -->
      <h2 class="dashboard__section-title">Browse Categories</h2>
      <app-dashboard-grid
        [categories]="liveCategories"
        (categoryClick)="onCategoryClick($event)">
      </app-dashboard-grid>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1200px; }
    .dashboard__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 28px;
      flex-wrap: wrap;
    }
    .dashboard__header-text { flex: 1; min-width: 0; }
    .dashboard__title {
      margin: 0;
      font-size: 1.8rem;
      font-weight: 800;
      color: #1f2937;
      letter-spacing: -0.02em;
    }
    .dashboard__subtitle {
      margin: 6px 0 0;
      font-size: 0.95rem;
      color: #6b7280;
    }
    .dashboard__actions {
      display: flex;
      gap: 10px;
      flex-shrink: 0;
    }
    @media (max-width: 768px) {
      .dashboard__title { font-size: 1.4rem; }
      .dashboard__subtitle { font-size: 0.85rem; }
      .dashboard__actions {
        width: 100%;
        justify-content: stretch;
      }
      .dashboard__actions .export-btn {
        flex: 1;
        justify-content: center;
      }
    }
    @media (max-width: 480px) {
      .dashboard__title { font-size: 1.2rem; }
      .dashboard__header { gap: 12px; margin-bottom: 20px; }
    }
    .export-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #fff;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;
    }
    .export-btn .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 20px; font-weight: normal; line-height: 1;
    }
    .export-btn--csv { color: #16a34a; }
    .export-btn--csv:hover { background: #f0fdf4; border-color: #86efac; }
    .export-btn--pdf { color: #dc2626; }
    .export-btn--pdf:hover { background: #fef2f2; border-color: #fca5a5; }
    .dashboard__stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    @media (max-width: 640px) {
      .dashboard__stats {
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
      }
    }
    @media (max-width: 400px) {
      .dashboard__stats {
        grid-template-columns: 1fr;
        gap: 10px;
      }
    }

    /* Progress summary bar */
    .dashboard__progress-summary {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 20px;
      margin-bottom: 28px;
    }
    .progress-summary__bar {
      height: 12px;
      background: #f3f4f6;
      border-radius: 6px;
      overflow: hidden;
      display: flex;
      margin-bottom: 12px;
    }
    .progress-summary__segment {
      height: 100%;
      transition: width 0.4s ease;
    }
    .progress-summary__segment--pass { background: #22c55e; }
    .progress-summary__segment--fail { background: #ef4444; }
    .progress-summary__segment--na { background: #d1d5db; }
    .progress-summary__legend {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }
    .progress-summary__item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.85rem;
      color: #6b7280;
      font-weight: 500;
    }
    .progress-summary__dot {
      width: 10px; height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .progress-summary__dot--pass { background: #22c55e; }
    .progress-summary__dot--fail { background: #ef4444; }
    .progress-summary__dot--na { background: #d1d5db; }
    .progress-summary__dot--unreviewed { background: #fbbf24; }

    .dashboard__section-title {
      font-size: 1.15rem;
      font-weight: 700;
      color: #1f2937;
      margin: 0 0 16px;
    }
    .dashboard__results { margin-bottom: 32px; }
    .results-table {
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      overflow: hidden;
    }
    .results-table__header {
      display: grid;
      grid-template-columns: 2fr 65px 65px 65px 65px 1fr;
      gap: 12px;
      padding: 14px 20px;
      background: #f9fafb;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6b7280;
      border-bottom: 1px solid #e5e7eb;
    }
    .results-table__row {
      display: grid;
      grid-template-columns: 2fr 65px 65px 65px 65px 1fr;
      gap: 12px;
      align-items: center;
      padding: 12px 20px;
      border-bottom: 1px solid #f3f4f6;
      transition: background 0.15s;
    }
    .results-table__row:last-child { border-bottom: none; }
    .results-table__row:hover { background: #f9fafb; }
    .results-table__category {
      font-size: 0.9rem;
      font-weight: 600;
      color: #374151;
      display: flex;
      align-items: center;
    }
    .results-table__valid,
    .results-table__total {
      font-size: 0.9rem;
      text-align: center;
      font-weight: 600;
    }
    .results-table__percentage {
      display: flex;
      align-items: center;
    }
    /* Mobile stats row - hidden on desktop */
    .results-table__mobile-stats {
      display: none;
    }
    /* Desktop only cells */
    .results-table__desktop-only {
      display: block;
    }

    @media (max-width: 768px) {
      .results-table {
        border-radius: 10px;
      }
      .results-table__header {
        display: none;
      }
      .results-table__desktop-only {
        display: none !important;
      }
      .results-table__mobile-stats {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .results-table__stat-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 8px;
        font-size: 0.82rem;
        font-weight: 700;
        background: #f3f4f6;
        color: #374151;
      }
      .results-table__stat-chip--pass { background: #f0fdf4; color: #16a34a; }
      .results-table__stat-chip--fail { background: #fef2f2; color: #dc2626; }
      .results-table__stat-chip--na   { background: #f9fafb; color: #6b7280; }
      .results-table__stat-chip--total { background: #eef2ff; color: #4338ca; }
      .results-table__stat-label {
        font-size: 0.68rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        opacity: 0.7;
      }
      .results-table__row {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
        padding: 14px 16px;
        min-width: unset;
      }
      .results-table__category {
        font-size: 0.92rem;
        font-weight: 700;
      }
      .results-table__percentage {
        width: 100%;
      }
    }
    @media (max-width: 480px) {
      .dashboard__progress-summary {
        padding: 14px;
      }
      .progress-summary__legend {
        gap: 12px;
      }
    }
    .material-icon {
      font-family: 'Material Symbols Outlined', sans-serif;
      font-size: 20px; font-weight: normal; line-height: 1;
    }
  `]
})
export class DashboardPageComponent implements OnInit, OnDestroy {
  categories: CategoryInfo[] = [];
  liveCategories: CategoryInfo[] = [];
  results: ASVSResult[] = [];
  totalRequirements = 0;
  overallStats: AssessmentStats = { total: 0, passed: 0, failed: 0, na: 0, unreviewed: 0, percentage: 0 };

  private statsInterval: any;
  private catStatsCache: Record<string, AssessmentStats> = {};

  constructor(
    private asvsService: AsvsDataService,
    private assessmentService: AssessmentService,
    private exportService: ExportService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.categories = this.asvsService.getCategories();
    this.results = this.asvsService.getResults();
    this.totalRequirements = this.asvsService.getTotalCount();
    this.refreshStats();

    // Refresh stats every second to reflect assessment changes
    this.statsInterval = setInterval(() => this.refreshStats(), 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.statsInterval);
  }

  /** Refresh all live stats from assessment service */
  private refreshStats(): void {
    this.overallStats = this.assessmentService.getOverallStats();
    this.catStatsCache = {};
    this.liveCategories = this.categories.map(cat => {
      const stats = this.assessmentService.getCategoryStats(cat.key);
      this.catStatsCache[cat.key] = stats;
      return {
        ...cat,
        validCount: stats.passed,
        percentage: stats.percentage
      };
    });
  }

  /** Get cached category stats */
  getCatStats(key: string): AssessmentStats {
    return this.catStatsCache[key] || { total: 0, passed: 0, failed: 0, na: 0, unreviewed: 0, percentage: 0 };
  }

  /** Get segment width for progress bar */
  getSegmentWidth(type: string): number {
    if (this.totalRequirements === 0) return 0;
    switch (type) {
      case 'pass': return (this.overallStats.passed / this.totalRequirements) * 100;
      case 'fail': return (this.overallStats.failed / this.totalRequirements) * 100;
      case 'na':   return (this.overallStats.na / this.totalRequirements) * 100;
      default:     return 0;
    }
  }

  /** Navigate to a category page */
  onCategoryClick(slug: string): void {
    this.router.navigate(['/category', slug]);
  }

  /** Get progress bar color based on percentage */
  getProgressColor(percentage: number): string {
    if (percentage >= 80) return '#22c55e';
    if (percentage >= 50) return '#eab308';
    if (percentage > 0) return '#f97316';
    return '#d1d5db';
  }

  /** Export as CSV */
  exportCSV(): void {
    this.exportService.exportCSV();
  }

  /** Export as PDF (print) */
  exportPDF(): void {
    this.exportService.exportPDF();
  }
}
