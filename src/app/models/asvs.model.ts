/**
 * OWASP ASVS Data Models
 * Defines the structure for all verification requirements and results
 */

/** A single ASVS verification requirement */
export interface ASVSRequirement {
  Area: string;           // Sub-category area (e.g. "Password Security")
  '#': string;            // Requirement ID (e.g. "2.1.1")
  'ASVS Level': string;   // Security level: "1", "2", "3" or special
  CWE?: string;           // Common Weakness Enumeration ID (optional)
  NIST?: string;          // NIST reference (optional)
  'Verification Requirement': string; // Full description of the requirement
}

/** Summary result for a security category */
export interface ASVSResult {
  'Security Category': string;  // Category name
  'Valid criteria': string;     // Number of passing criteria
  'Total criteria': string;     // Total number of criteria
  'Validity Percentage': string; // Pass rate as percentage
}

/** The full data structure from data.txt */
export interface ASVSData {
  Architecture: ASVSRequirement[];
  'ASVS Results': ASVSResult[];
  Authentication: ASVSRequirement[];
  'Session Management': ASVSRequirement[];
  'Access Control': ASVSRequirement[];
  'Input Validation': ASVSRequirement[];
  'Cryptography at Rest': ASVSRequirement[];
  'Error Handling and Logging': ASVSRequirement[];
  'Data Protection': ASVSRequirement[];
  'Communication Security': ASVSRequirement[];
  'Malicious Code': ASVSRequirement[];
  'Business Logic': ASVSRequirement[];
  'Files and Resources': ASVSRequirement[];
  'API and Web Service': ASVSRequirement[];
  Configuration: ASVSRequirement[];
  [key: string]: ASVSRequirement[] | ASVSResult[];
}

/** Processed category for display in the UI */
export interface CategoryInfo {
  key: string;              // Original key from data (e.g. "Access Control")
  name: string;             // Display name
  slug: string;             // URL-friendly slug
  icon: string;             // CSS icon class
  itemCount: number;        // Total requirements in this category
  validCount: number;       // Number of valid/passing requirements
  percentage: number;       // Validity percentage
  color: string;            // Theme color for the category
}

// ── Assessment Types ─────────────────────────────

/** Tri-state assessment status for each requirement */
export type AssessmentStatus = 'pass' | 'fail' | 'na' | 'none';

/** Assessment entry for a single requirement */
export interface RequirementAssessment {
  requirementId: string;    // The '#' field (e.g. "2.1.1")
  categoryKey: string;      // Category key (e.g. "Authentication")
  status: AssessmentStatus; // Current assessment status
  notes: string;            // Developer notes / evidence
  updatedAt: string;        // ISO date of last change
}

/** Full assessment state persisted in localStorage */
export interface AssessmentState {
  projectName: string;
  assessorName: string;
  startedAt: string;
  lastModified: string;
  assessments: Record<string, RequirementAssessment>; // keyed by requirement '#'
}

/** Computed stats for a category or overall */
export interface AssessmentStats {
  total: number;
  passed: number;
  failed: number;
  na: number;
  unreviewed: number;
  percentage: number; // (passed / (total - na)) * 100
}
