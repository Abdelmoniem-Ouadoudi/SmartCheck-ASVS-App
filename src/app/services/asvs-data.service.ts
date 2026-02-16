import { Injectable } from '@angular/core';
import { ASVSData, ASVSRequirement, ASVSResult, CategoryInfo } from '../models/asvs.model';

/**
 * Service that manages all OWASP ASVS data.
 * Loads data from the embedded JSON and provides
 * methods to query, filter, and aggregate requirements.
 */
@Injectable({ providedIn: 'root' })
export class AsvsDataService {

  private data!: ASVSData;

  /** All category keys excluding 'ASVS Results' */
  private categoryKeys: string[] = [
    'Architecture',
    'Authentication',
    'Session Management',
    'Access Control',
    'Input Validation',
    'Cryptography at Rest',
    'Error Handling and Logging',
    'Data Protection',
    'Communication Security',
    'Malicious Code',
    'Business Logic',
    'Files and Resources',
    'API and Web Service',
    'Configuration'
  ];

  /** Color palette for categories */
  private colors: string[] = [
    '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
    '#f97316', '#eab308', '#22c55e', '#14b8a6',
    '#06b6d4', '#3b82f6', '#a855f7', '#f43f5e',
    '#10b981', '#6366f1'
  ];

  /** Icon names mapped to each category */
  private icons: Record<string, string> = {
    'Architecture':                'architecture',
    'Authentication':              'lock',
    'Session Management':          'timer',
    'Access Control':              'shield',
    'Input Validation':            'filter_alt',
    'Cryptography at Rest':        'enhanced_encryption',
    'Error Handling and Logging':  'bug_report',
    'Data Protection':             'security',
    'Communication Security':      'wifi_lock',
    'Malicious Code':              'dangerous',
    'Business Logic':              'account_tree',
    'Files and Resources':         'folder_open',
    'API and Web Service':         'api',
    'Configuration':               'settings'
  };

  constructor() {
    this.loadData();
  }

  /** Load the embedded ASVS JSON data */
  private loadData(): void {
    // Data is loaded from the assets JSON file at build time
    // For simplicity, we embed it via the HTTP client in the app initializer
    // Here we initialize with empty data; actual loading happens via setData()
    this.data = {} as ASVSData;
  }

  /** Set data from external source (called from app initializer or resolver) */
  setData(data: ASVSData): void {
    this.data = data;
  }

  /** Get the raw data object */
  getData(): ASVSData {
    return this.data;
  }

  /** Get all category keys */
  getCategoryKeys(): string[] {
    return this.categoryKeys;
  }

  /** Get ASVS results summary */
  getResults(): ASVSResult[] {
    return this.data['ASVS Results'] || [];
  }

  /** Get all requirements for a given category key */
  getRequirements(categoryKey: string): ASVSRequirement[] {
    return (this.data[categoryKey] as ASVSRequirement[]) || [];
  }

  /** Get all requirements across all categories */
  getAllRequirements(): ASVSRequirement[] {
    return this.categoryKeys.reduce((acc, key) => {
      return acc.concat(this.getRequirements(key));
    }, [] as ASVSRequirement[]);
  }

  /** Get processed category info for all categories */
  getCategories(): CategoryInfo[] {
    return this.categoryKeys.map((key, index) => {
      const items = this.getRequirements(key);
      const result = this.getResults().find(
        r => r['Security Category'].toLowerCase() === key.toLowerCase()
          || r['Security Category'].toLowerCase().includes(key.toLowerCase().split(' ')[0])
      );

      return {
        key,
        name: key,
        slug: this.slugify(key),
        icon: this.icons[key] || 'category',
        itemCount: items.length,
        validCount: result ? parseInt(result['Valid criteria'], 10) : 0,
        percentage: result ? parseFloat(result['Validity Percentage']) : 0,
        color: this.colors[index % this.colors.length]
      };
    });
  }

  /** Get a single category info by slug */
  getCategoryBySlug(slug: string): CategoryInfo | undefined {
    return this.getCategories().find(c => c.slug === slug);
  }

  /** Get requirements by slug */
  getRequirementsBySlug(slug: string): ASVSRequirement[] {
    const category = this.getCategoryBySlug(slug);
    return category ? this.getRequirements(category.key) : [];
  }

  /** Get unique areas within a category */
  getAreas(categoryKey: string): string[] {
    const items = this.getRequirements(categoryKey);
    return [...new Set(items.map(item => item.Area.trim()))];
  }

  /** Get unique ASVS levels across all data */
  getLevels(): string[] {
    return ['1', '2', '3'];
  }

  /** Filter requirements by search text, level, and area */
  filterRequirements(
    requirements: ASVSRequirement[],
    search: string = '',
    level: string = '',
    area: string = ''
  ): ASVSRequirement[] {
    return requirements.filter(req => {
      const matchesSearch = !search ||
        req['Verification Requirement'].toLowerCase().includes(search.toLowerCase()) ||
        req['#'].toLowerCase().includes(search.toLowerCase()) ||
        req.Area.toLowerCase().includes(search.toLowerCase());

      const matchesLevel = !level || req['ASVS Level'] === level;
      const matchesArea = !area || req.Area.trim() === area;

      return matchesSearch && matchesLevel && matchesArea;
    });
  }

  /** Get total count of all requirements */
  getTotalCount(): number {
    return this.getAllRequirements().length;
  }

  /** Convert a category name to a URL-friendly slug */
  private slugify(text: string): string {
    return text.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
