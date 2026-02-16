import { NgModule, APP_INITIALIZER } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Services
import { AsvsDataService } from './services/asvs-data.service';
import { AuthService } from './services/auth.service';
import { AssessmentService } from './services/assessment.service';
import { ExportService } from './services/export.service';

// Guards
import { AuthGuard } from './guards/auth.guard';

// Atoms
import { BadgeComponent } from './components/atoms/badge/badge.component';
import { SearchInputComponent } from './components/atoms/search-input/search-input.component';
import { ProgressBarComponent } from './components/atoms/progress-bar/progress-bar.component';
import { IconButtonComponent } from './components/atoms/icon-button/icon-button.component';
import { ToastComponent } from './components/atoms/toast/toast.component';

// Molecules
import { RequirementCardComponent } from './components/molecules/requirement-card/requirement-card.component';
import { StatsCardComponent } from './components/molecules/stats-card/stats-card.component';
import { FilterBarComponent } from './components/molecules/filter-bar/filter-bar.component';
import { AiSuggestionBoxComponent } from './components/molecules/ai-suggestion-box/ai-suggestion-box.component';

// Pipes
import { SafeHtmlPipe } from './pipes/safe-html.pipe';

// Organisms
import { RequirementListComponent } from './components/organisms/requirement-list/requirement-list.component';
import { CategorySidebarComponent } from './components/organisms/category-sidebar/category-sidebar.component';
import { DashboardGridComponent } from './components/organisms/dashboard-grid/dashboard-grid.component';
import { CategoryHeaderComponent } from './components/organisms/category-header/category-header.component';

// Templates
import { MainLayoutComponent } from './components/templates/main-layout/main-layout.component';

// Pages
import { DashboardPageComponent } from './components/pages/dashboard-page/dashboard-page.component';
import { CategoryPageComponent } from './components/pages/category-page/category-page.component';
import { LoginPageComponent } from './components/pages/login-page/login-page.component';

/**
 * Factory function to load ASVS data before the app starts.
 */
export function initializeApp(http: HttpClient, asvsService: AsvsDataService) {
  return () => http.get('assets/asvs-data.json')
    .toPromise()
    .then((data: any) => {
      asvsService.setData(data);
    });
}

@NgModule({
  declarations: [
    AppComponent,
    // Atoms
    BadgeComponent,
    SearchInputComponent,
    ProgressBarComponent,
    IconButtonComponent,
    ToastComponent,
    // Molecules
    RequirementCardComponent,
    StatsCardComponent,
    FilterBarComponent,
    AiSuggestionBoxComponent,
    // Pipes
    SafeHtmlPipe,
    // Organisms
    RequirementListComponent,
    CategorySidebarComponent,
    DashboardGridComponent,
    CategoryHeaderComponent,
    // Templates
    MainLayoutComponent,
    // Pages
    DashboardPageComponent,
    CategoryPageComponent,
    LoginPageComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    CommonModule,
    FormsModule,
    AppRoutingModule
  ],
  providers: [
    AsvsDataService,
    AuthService,
    AssessmentService,
    ExportService,
    AuthGuard,
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [HttpClient, AsvsDataService],
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
