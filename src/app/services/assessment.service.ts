import { Injectable } from '@angular/core';
import {
  AssessmentState,
  AssessmentStats,
  AssessmentStatus,
  RequirementAssessment,
  ASVSRequirement
} from '../models/asvs.model';
import { AsvsDataService } from './asvs-data.service';

/**
 * Service that manages the requirement assessment state.
 * Persists all assessments (pass/fail/na + notes) in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AssessmentService {

  private readonly STORAGE_KEY = 'asvs_assessment';
  private state!: AssessmentState;

  constructor(private asvsService: AsvsDataService) {
    this.loadState();
  }

  // ── Persistence ─────────────────────────────────

  /** Load state from localStorage or initialize empty */
  private loadState(): void {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (raw) {
      try {
        this.state = JSON.parse(raw);
        return;
      } catch { /* fall through */ }
    }
    this.state = {
      projectName: '',
      assessorName: '',
      startedAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      assessments: {}
    };
  }

  /** Save current state to localStorage */
  private saveState(): void {
    this.state.lastModified = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
  }

  // ── Assessment CRUD ─────────────────────────────

  /** Get the assessment for a specific requirement */
  getAssessment(requirementId: string): RequirementAssessment | undefined {
    return this.state.assessments[requirementId];
  }

  /** Get status for a requirement (defaults to 'none') */
  getStatus(requirementId: string): AssessmentStatus {
    return this.state.assessments[requirementId]?.status || 'none';
  }

  /** Get notes for a requirement */
  getNotes(requirementId: string): string {
    return this.state.assessments[requirementId]?.notes || '';
  }

  /** Set the assessment status for a requirement */
  setStatus(requirementId: string, categoryKey: string, status: AssessmentStatus): void {
    if (!this.state.assessments[requirementId]) {
      this.state.assessments[requirementId] = {
        requirementId,
        categoryKey,
        status,
        notes: '',
        updatedAt: new Date().toISOString()
      };
    } else {
      this.state.assessments[requirementId].status = status;
      this.state.assessments[requirementId].updatedAt = new Date().toISOString();
    }
    this.saveState();
  }

  /** Set notes for a requirement */
  setNotes(requirementId: string, categoryKey: string, notes: string): void {
    if (!this.state.assessments[requirementId]) {
      this.state.assessments[requirementId] = {
        requirementId,
        categoryKey,
        status: 'none',
        notes,
        updatedAt: new Date().toISOString()
      };
    } else {
      this.state.assessments[requirementId].notes = notes;
      this.state.assessments[requirementId].updatedAt = new Date().toISOString();
    }
    this.saveState();
  }

  // ── Statistics ──────────────────────────────────

  /** Compute stats for a specific category */
  getCategoryStats(categoryKey: string): AssessmentStats {
    const requirements = this.asvsService.getRequirements(categoryKey);
    return this.computeStats(requirements);
  }

  /** Compute overall stats across all categories */
  getOverallStats(): AssessmentStats {
    const requirements = this.asvsService.getAllRequirements();
    return this.computeStats(requirements);
  }

  /** Compute stats from a set of requirements */
  private computeStats(requirements: ASVSRequirement[]): AssessmentStats {
    let passed = 0, failed = 0, na = 0, unreviewed = 0;

    for (const req of requirements) {
      const status = this.getStatus(req['#']);
      switch (status) {
        case 'pass': passed++; break;
        case 'fail': failed++; break;
        case 'na':   na++; break;
        default:     unreviewed++; break;
      }
    }

    const applicable = requirements.length - na;
    const percentage = applicable > 0 ? (passed / applicable) * 100 : 0;

    return {
      total: requirements.length,
      passed,
      failed,
      na,
      unreviewed,
      percentage: Math.round(percentage * 10) / 10
    };
  }

  // ── All assessments ─────────────────────────────

  /** Get all assessments as an array */
  getAllAssessments(): RequirementAssessment[] {
    return Object.values(this.state.assessments);
  }

  /** Get the full assessment state */
  getState(): AssessmentState {
    return this.state;
  }

  /** Set project metadata */
  setProjectInfo(projectName: string, assessorName: string): void {
    this.state.projectName = projectName;
    this.state.assessorName = assessorName;
    this.saveState();
  }

  /** Reset all assessments (dangerous - requires confirmation in UI) */
  resetAll(): void {
    this.state.assessments = {};
    this.state.startedAt = new Date().toISOString();
    this.saveState();
  }
}
