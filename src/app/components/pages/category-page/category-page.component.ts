import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AsvsDataService } from '../../../services/asvs-data.service';
import { AssessmentService } from '../../../services/assessment.service';
import { ASVSRequirement, CategoryInfo, AssessmentStats } from '../../../models/asvs.model';

/**
 * PAGE: CategoryPage
 * Displays all verification requirements for a specific ASVS category.
 * Includes search, filters, assessment controls, and live compliance stats.
 */
@Component({
  selector: 'app-category-page',
  template: `
    <div class="category-page" *ngIf="category">
      <!-- Back navigation -->
      <a class="category-page__back" (click)="goBack()">
        ← Back to Dashboard
      </a>

      <!-- Category header with live stats -->
      <app-category-header
        *ngIf="liveCategory"
        [category]="liveCategory"
        [stats]="categoryStats">
      </app-category-header>

      <!-- Search bar -->
      <div class="category-page__search">
        <app-search-input
          placeholder="Search requirements by ID, keyword, or area..."
          [value]="searchText"
          (searchChange)="onSearchChange($event)">
        </app-search-input>
      </div>

      <!-- Filter bar -->
      <div class="category-page__filters">
        <app-filter-bar
          [levels]="levels"
          [areas]="areas"
          [selectedLevel]="selectedLevel"
          [selectedArea]="selectedArea"
          [resultCount]="filteredRequirements.length"
          (levelChange)="onLevelChange($event)"
          (areaChange)="onAreaChange($event)">
        </app-filter-bar>
      </div>

      <!-- Requirements list with categoryKey for assessment -->
      <app-requirement-list
        [requirements]="filteredRequirements"
        [categoryKey]="category.key">
      </app-requirement-list>
    </div>

    <!-- 404 state if category not found -->
    <div class="not-found" *ngIf="!category && loaded">
      <h2>Category not found</h2>
      <p>The requested category does not exist.</p>
      <a (click)="goBack()">← Return to Dashboard</a>
    </div>
  `,
  styles: [`
    .category-page {
      max-width: 960px;
    }
    @media (max-width: 480px) {
      .category-page__back {
        font-size: 0.82rem;
        margin-bottom: 12px;
      }
    }
    .category-page__back {
      display: inline-block;
      font-size: 0.9rem;
      color: #6366f1;
      cursor: pointer;
      margin-bottom: 16px;
      text-decoration: none;
      transition: color 0.15s;
    }
    .category-page__back:hover {
      color: #4338ca;
    }
    .category-page__search {
      margin-bottom: 16px;
    }
    .category-page__filters {
      margin-bottom: 20px;
    }
    .not-found {
      text-align: center;
      padding: 80px 20px;
      color: #6b7280;
    }
    .not-found h2 {
      color: #374151;
    }
    .not-found a {
      color: #6366f1;
      cursor: pointer;
    }
  `]
})
export class CategoryPageComponent implements OnInit {
  /** Current category info */
  category: CategoryInfo | undefined;

  /** Live category with assessment-driven stats */
  liveCategory: CategoryInfo | undefined;

  /** Assessment stats for this category */
  categoryStats: AssessmentStats | undefined;

  /** All requirements for this category (unfiltered) */
  allRequirements: ASVSRequirement[] = [];

  /** Filtered requirements based on search/filters */
  filteredRequirements: ASVSRequirement[] = [];

  /** Available areas within this category */
  areas: string[] = [];

  /** Available levels */
  levels: string[] = ['1', '2', '3'];

  /** Current filter state */
  searchText = '';
  selectedLevel = '';
  selectedArea = '';

  /** Whether initial data load has completed */
  loaded = false;

  /** Interval for refreshing stats */
  private statsInterval: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private asvsService: AsvsDataService,
    private assessmentService: AssessmentService
  ) {}

  ngOnInit(): void {
    // React to route param changes
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug') || '';
      this.loadCategory(slug);
    });

    // Periodically refresh stats (picks up assessment changes from cards)
    this.statsInterval = setInterval(() => this.refreshStats(), 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.statsInterval);
  }

  /** Load category data by slug */
  private loadCategory(slug: string): void {
    this.category = this.asvsService.getCategoryBySlug(slug);

    if (this.category) {
      this.allRequirements = this.asvsService.getRequirements(this.category.key);
      this.areas = this.asvsService.getAreas(this.category.key);
      this.applyFilters();
      this.refreshStats();
    }

    this.loaded = true;
  }

  /** Refresh live stats from assessment service */
  private refreshStats(): void {
    if (!this.category) return;
    this.categoryStats = this.assessmentService.getCategoryStats(this.category.key);
    this.liveCategory = {
      ...this.category,
      validCount: this.categoryStats.passed,
      percentage: this.categoryStats.percentage
    };
  }

  /** Apply all current filters */
  private applyFilters(): void {
    this.filteredRequirements = this.asvsService.filterRequirements(
      this.allRequirements,
      this.searchText,
      this.selectedLevel,
      this.selectedArea
    );
  }

  /** Handle search text changes */
  onSearchChange(text: string): void {
    this.searchText = text;
    this.applyFilters();
  }

  /** Handle level filter changes */
  onLevelChange(level: string): void {
    this.selectedLevel = level;
    this.applyFilters();
  }

  /** Handle area filter changes */
  onAreaChange(area: string): void {
    this.selectedArea = area;
    this.applyFilters();
  }

  /** Navigate back to dashboard */
  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
