import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { ASVSRequirement } from '../models/asvs.model';
import { environment } from '../../environments/environment';

/**
 * Service that generates ASVS implementation guides using Moonshot AI (Kimi) API.
 * Calls the Moonshot API directly from the browser (no backend needed).
 * Uses OpenAI-compatible chat completions format.
 * Includes an in-memory cache to avoid redundant API calls.
 */
@Injectable({ providedIn: 'root' })
export class AiGuideService {

  private cache = new Map<string, string>();

  constructor(private http: HttpClient) {}

  /**
   * Generate an implementation guide for a specific ASVS requirement.
   * Returns cached result if available, otherwise calls Moonshot API.
   */
  getImplementationGuide(requirement: ASVSRequirement, categoryName: string): Observable<string> {
    const reqId = requirement['#'];

    // Return from cache if available
    if (this.cache.has(reqId)) {
      return of(this.cache.get(reqId)!);
    }

    // Validate API key
    if (!environment.aiApiKey || environment.aiApiKey === 'PASTE_YOUR_API_KEY_HERE') {
      return throwError(() => new Error(
        'API key not configured. Please add your key to src/environments/environment.ts'
      ));
    }

    const prompt = this.buildPrompt(requirement, categoryName);

    const body = {
      model: environment.aiModel,
      messages: [
        {
          role: 'system',
          content: 'You are a Senior Security Architect and Full-Stack Developer specialized in OWASP ASVS compliance. You provide actionable, production-ready implementation guidance. Always respond in well-structured Markdown.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2048,
      top_p: 0.95
    };

    return this.http.post<any>(environment.aiApiUrl, body, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${environment.aiApiKey}`
      })
    }).pipe(
      map(response => {
        const text = response?.choices?.[0]?.message?.content;
        if (!text) {
          throw new Error('Empty response from AI API');
        }
        return text;
      }),
      tap(markdown => {
        // Cache the result
        this.cache.set(reqId, markdown);
      }),
      catchError(err => {
        const message = err?.error?.error?.message || err?.error?.message || err?.message || 'Unknown error calling AI API';
        return throwError(() => new Error(message));
      })
    );
  }

  /**
   * Generate a fallback demo guide when the API is unavailable.
   * This proves the feature works end-to-end even without a live API connection.
   */
  getFallbackGuide(requirement: ASVSRequirement, categoryName: string): string {
    return `> **📌 Note:** This is a demo fallback guide generated offline because the AI API was temporarily unavailable. In production, this guide would be dynamically generated with implementation details specific to requirement **${requirement['#']}**.

---

## 💡 Implementation Logic

This requirement (**${requirement['#']}** — *${requirement.Area}*) belongs to the **${categoryName}** category. ${requirement['Verification Requirement']}

Implementing this control is essential because it directly addresses a common attack vector. The core approach is to enforce this check at the server level (never trust the client alone) and complement it with frontend UX validation for a smooth user experience.

## 🖥️ Backend Implementation (Spring Boot / Java)

\`\`\`java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class AsvsSecurityConfig {

    /**
     * Requirement ${requirement['#']}: ${requirement.Area}
     * Enforces the ASVS control at the application level.
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/public/**").permitAll()
                .anyRequest().authenticated()
            )
            .headers(headers -> headers
                .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'"))
                .frameOptions(frame -> frame.deny())
            );
        return http.build();
    }
}
\`\`\`

## 🌐 Frontend Implementation (Angular)

\`\`\`typescript
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

/**
 * Requirement ${requirement['#']}: Client-side complementary validation
 */
@Component({
  selector: 'app-secure-form',
  template: \\\`
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div *ngIf="form.errors" class="alert alert-danger">
        Validation failed — please check your input.
      </div>
      <button type="submit" [disabled]="form.invalid">Submit</button>
    </form>
  \\\`
})
export class SecureFormComponent implements OnInit {
  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      input: ['', [Validators.required, Validators.maxLength(255)]]
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      // Send to backend — server-side validation is the real enforcement
      console.log('Submitting:', this.form.value);
    }
  }
}
\`\`\`

## ⚠️ Common Pitfalls

1. **Client-only validation**: Never rely solely on frontend checks. Attackers can bypass JavaScript validation entirely. Always enforce the control on the backend.
2. **Missing edge cases**: Developers often validate the "happy path" but forget about Unicode characters, empty strings, boundary values, or encoded payloads that can bypass filters.

## 🧪 Testing Hint

\`\`\`bash
# Quick smoke test — verify the endpoint enforces the requirement
curl -v -X POST https://localhost:8443/api/protected \\
  -H "Content-Type: application/json" \\
  -d '{"test": "payload"}' \\
  --insecure

# Expected: 401 Unauthorized (if no auth token)
# or: 400 Bad Request (if validation rejects the payload)
\`\`\``;
  }

  /** Clear the in-memory cache */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Build the structured prompt for the Gemini API.
   * Instructs the model to return Markdown formatted for an Angular UI.
   */
  private buildPrompt(req: ASVSRequirement, categoryName: string): string {
    return `You are a Senior Security Architect and Full-Stack Developer specialized in OWASP ASVS compliance.
Your task is to provide actionable, production-ready implementation guidance for a specific ASVS requirement.

**Requirement Details:**
- **ID:** ${req['#']}
- **Category:** ${categoryName}
- **Area:** ${req.Area}
- **ASVS Level:** ${req['ASVS Level']}
${req.CWE ? `- **CWE:** CWE-${req.CWE}` : ''}
${req.NIST ? `- **NIST:** ${req.NIST}` : ''}
- **Description:** ${req['Verification Requirement']}

**Generate a structured implementation guide in Markdown with these exact sections:**

## 💡 Implementation Logic
Provide a 2-3 sentence explanation of why this requirement matters and the core logic to satisfy it.

## 🖥️ Backend Implementation (Spring Boot / Java)
Provide a clean, production-ready Spring Boot code snippet that implements this requirement.
Use proper annotations, configuration, or security filters as appropriate.
Include necessary imports. Wrap code in a \`\`\`java code block.

## 🌐 Frontend Implementation (Angular)
If this requirement has a frontend aspect (e.g., input validation, secure headers, UI controls), provide an Angular code snippet.
If it's purely backend, write "This requirement is primarily enforced on the backend. No frontend changes needed." and then suggest what the frontend could do to complement (e.g., UX feedback).
Wrap code in a \`\`\`typescript code block.

## ⚠️ Common Pitfalls
List exactly 2 common mistakes developers make when implementing this requirement. Be specific and actionable.
Format as a numbered list.

## 🧪 Testing Hint
Provide one quick, practical way to verify this requirement is working. This could be a curl command, a browser DevTools check, a unit test snippet, or a specific tool to use.
Wrap any commands in a \`\`\`bash code block.

**Constraints:**
- Use Java 17+ / Spring Boot 3.x / Spring Security 6.x syntax
- Use Angular 14+ syntax
- Keep code clean, modern, and readable
- Be professional, direct, and helpful
- Do NOT add any text outside the defined sections above`;
  }
}
