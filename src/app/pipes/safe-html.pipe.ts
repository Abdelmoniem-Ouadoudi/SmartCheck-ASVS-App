import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Pipe to bypass Angular's built-in HTML sanitization.
 * Used to render trusted Markdown-to-HTML output from the AI guide service.
 *
 * Usage: <div [innerHTML]="htmlContent | safeHtml"></div>
 */
@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(value || '');
  }
}
