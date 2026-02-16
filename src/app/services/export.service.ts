import { Injectable } from '@angular/core';
import { AsvsDataService } from './asvs-data.service';
import { AssessmentService } from './assessment.service';
import { ASVSRequirement } from '../models/asvs.model';

/**
 * Service for exporting ASVS assessment data as CSV or PDF (print).
 */
@Injectable({ providedIn: 'root' })
export class ExportService {

  constructor(
    private asvsService: AsvsDataService,
    private assessmentService: AssessmentService
  ) {}

  // ── CSV Export ──────────────────────────────────

  /** Export all assessments as a CSV file */
  exportCSV(): void {
    const rows: string[][] = [];

    // Header
    rows.push([
      'Category',
      'Requirement ID',
      'Area',
      'ASVS Level',
      'CWE',
      'NIST',
      'Verification Requirement',
      'Status',
      'Notes',
      'Last Updated'
    ]);

    // Data rows
    const categoryKeys = this.asvsService.getCategoryKeys();
    for (const key of categoryKeys) {
      const requirements = this.asvsService.getRequirements(key);
      for (const req of requirements) {
        const assessment = this.assessmentService.getAssessment(req['#']);
        rows.push([
          key,
          req['#'],
          req.Area,
          req['ASVS Level'],
          req.CWE || '',
          req.NIST || '',
          req['Verification Requirement'],
          assessment?.status || 'unreviewed',
          assessment?.notes || '',
          assessment?.updatedAt || ''
        ]);
      }
    }

    // Summary section
    rows.push([]);
    rows.push(['=== COMPLIANCE SUMMARY ===']);
    rows.push(['Category', 'Total', 'Passed', 'Failed', 'N/A', 'Unreviewed', 'Compliance %']);

    for (const key of categoryKeys) {
      const stats = this.assessmentService.getCategoryStats(key);
      rows.push([
        key,
        String(stats.total),
        String(stats.passed),
        String(stats.failed),
        String(stats.na),
        String(stats.unreviewed),
        stats.percentage.toFixed(1) + '%'
      ]);
    }

    const overall = this.assessmentService.getOverallStats();
    rows.push([
      'TOTAL',
      String(overall.total),
      String(overall.passed),
      String(overall.failed),
      String(overall.na),
      String(overall.unreviewed),
      overall.percentage.toFixed(1) + '%'
    ]);

    // Build CSV string
    const csvContent = rows.map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    this.downloadFile(csvContent, 'asvs-assessment.csv', 'text/csv;charset=utf-8;');
  }

  // ── PDF Export (Print) ──────────────────────────

  /** Generate a print-friendly HTML report and trigger browser print */
  exportPDF(): void {
    const state = this.assessmentService.getState();
    const categoryKeys = this.asvsService.getCategoryKeys();
    const overall = this.assessmentService.getOverallStats();

    let html = `
<!DOCTYPE html>
<html>
<head>
  <title>OWASP ASVS Compliance Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; color: #222; padding: 24px; }
    h1 { font-size: 20px; color: #1e1b4b; margin-bottom: 4px; }
    h2 { font-size: 15px; color: #4338ca; margin: 20px 0 8px; padding-bottom: 4px; border-bottom: 2px solid #e0e7ff; }
    h3 { font-size: 13px; color: #374151; margin: 14px 0 6px; }
    .meta { color: #6b7280; font-size: 10px; margin-bottom: 16px; }
    .meta span { margin-right: 16px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10px; }
    th { background: #f3f4f6; text-align: left; padding: 6px 8px; font-weight: 600; border: 1px solid #e5e7eb; }
    td { padding: 5px 8px; border: 1px solid #e5e7eb; vertical-align: top; }
    tr:nth-child(even) { background: #f9fafb; }
    .status-pass { color: #16a34a; font-weight: 600; }
    .status-fail { color: #dc2626; font-weight: 600; }
    .status-na { color: #9ca3af; font-weight: 600; }
    .status-none { color: #d97706; }
    .summary-row td { font-weight: 700; background: #eef2ff !important; }
    .notes { font-style: italic; color: #6b7280; max-width: 200px; }
    .overall-box { background: #eef2ff; border: 2px solid #c7d2fe; border-radius: 8px; padding: 12px 16px; margin: 12px 0; display: flex; gap: 24px; }
    .overall-box .stat { text-align: center; }
    .overall-box .stat-value { font-size: 18px; font-weight: 700; color: #4338ca; }
    .overall-box .stat-label { font-size: 9px; color: #6b7280; text-transform: uppercase; }
    @media print {
      body { padding: 0; }
      h2 { page-break-before: auto; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>OWASP ASVS Compliance Report</h1>
  <div class="meta">
    <span><b>Project:</b> ${this.escapeHtml(state.projectName || 'Unnamed Project')}</span>
    <span><b>Assessor:</b> ${this.escapeHtml(state.assessorName || 'Unknown')}</span>
    <span><b>Date:</b> ${new Date().toLocaleDateString()}</span>
    <span><b>Started:</b> ${new Date(state.startedAt).toLocaleDateString()}</span>
  </div>

  <div class="overall-box">
    <div class="stat"><div class="stat-value">${overall.percentage.toFixed(1)}%</div><div class="stat-label">Overall Compliance</div></div>
    <div class="stat"><div class="stat-value">${overall.total}</div><div class="stat-label">Total</div></div>
    <div class="stat"><div class="stat-value" style="color:#16a34a">${overall.passed}</div><div class="stat-label">Passed</div></div>
    <div class="stat"><div class="stat-value" style="color:#dc2626">${overall.failed}</div><div class="stat-label">Failed</div></div>
    <div class="stat"><div class="stat-value" style="color:#9ca3af">${overall.na}</div><div class="stat-label">N/A</div></div>
    <div class="stat"><div class="stat-value" style="color:#d97706">${overall.unreviewed}</div><div class="stat-label">Unreviewed</div></div>
  </div>

  <h2>Compliance Summary by Category</h2>
  <table>
    <thead><tr><th>Category</th><th>Total</th><th>Pass</th><th>Fail</th><th>N/A</th><th>Unreviewed</th><th>Compliance</th></tr></thead>
    <tbody>`;

    for (const key of categoryKeys) {
      const stats = this.assessmentService.getCategoryStats(key);
      html += `
      <tr>
        <td><b>${this.escapeHtml(key)}</b></td>
        <td>${stats.total}</td>
        <td class="status-pass">${stats.passed}</td>
        <td class="status-fail">${stats.failed}</td>
        <td class="status-na">${stats.na}</td>
        <td class="status-none">${stats.unreviewed}</td>
        <td><b>${stats.percentage.toFixed(1)}%</b></td>
      </tr>`;
    }

    html += `
      <tr class="summary-row">
        <td>TOTAL</td>
        <td>${overall.total}</td>
        <td class="status-pass">${overall.passed}</td>
        <td class="status-fail">${overall.failed}</td>
        <td class="status-na">${overall.na}</td>
        <td class="status-none">${overall.unreviewed}</td>
        <td>${overall.percentage.toFixed(1)}%</td>
      </tr>
    </tbody>
  </table>`;

    // Detail by category
    for (const key of categoryKeys) {
      const requirements = this.asvsService.getRequirements(key);
      if (requirements.length === 0) continue;

      html += `
  <h2>${this.escapeHtml(key)}</h2>
  <table>
    <thead><tr><th style="width:60px">#</th><th>Area</th><th style="width:30px">Lvl</th><th>Requirement</th><th style="width:55px">Status</th><th>Notes</th></tr></thead>
    <tbody>`;

      for (const req of requirements) {
        const assessment = this.assessmentService.getAssessment(req['#']);
        const status = assessment?.status || 'none';
        const statusClass = 'status-' + status;
        const statusLabel = status === 'none' ? 'Unreviewed' : status.toUpperCase();
        const notes = assessment?.notes || '';

        html += `
      <tr>
        <td><code>${this.escapeHtml(req['#'])}</code></td>
        <td>${this.escapeHtml(req.Area)}</td>
        <td>${this.escapeHtml(req['ASVS Level'])}</td>
        <td>${this.escapeHtml(req['Verification Requirement']).substring(0, 200)}${req['Verification Requirement'].length > 200 ? '...' : ''}</td>
        <td class="${statusClass}">${statusLabel}</td>
        <td class="notes">${this.escapeHtml(notes).substring(0, 100)}${notes.length > 100 ? '...' : ''}</td>
      </tr>`;
      }

      html += `
    </tbody>
  </table>`;
    }

    html += `
  <div class="meta" style="margin-top:20px; text-align:center;">
    Generated by SmartCheck ASVS &mdash; ${new Date().toLocaleString()}
  </div>
</body>
</html>`;

    // Open in new window and trigger print
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  }

  // ── Helpers ─────────────────────────────────────

  /** Trigger file download */
  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob(['\uFEFF' + content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  /** Escape HTML special characters */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
