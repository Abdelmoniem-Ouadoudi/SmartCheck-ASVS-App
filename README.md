# SmartCheck ASVS

OWASP ASVS compliance dashboard built with Angular. Lets you track security requirements across 14 categories, mark them as Pass/Fail/N/A, and export reports.

## Features

- Browse 300+ ASVS verification requirements organized by category
- Track compliance status (Pass / Fail / N/A) per requirement
- Add notes to each requirement (saved in localStorage)
- Dashboard with compliance stats and progress bars
- AI-powered implementation guides using Groq API (Llama 3.3 70B)
- Export to CSV and PDF
- Search and filter by level, category, or keyword

## Tech Stack

- Angular 14.2 / TypeScript 4.7
- RxJS + LocalStorage for state
- SCSS (inline styles)
- Groq API for AI guides
- marked for Markdown rendering

## Getting Started

Prerequisites: Node.js 16+, Angular CLI 14+

```bash
npm install
ng serve
```

Open http://localhost:4200

## AI Guide Setup

The "How to implement" button on each requirement uses the Groq API.

1. Get a free API key at https://console.groq.com
2. Add it to `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  aiApiKey: 'YOUR_GROQ_API_KEY',
  aiModel: 'llama-3.3-70b-versatile',
  aiApiUrl: 'https://api.groq.com/openai/v1/chat/completions'
};
```

3. Restart `ng serve`

If the API key is missing or the API is down, a fallback demo guide is shown instead.

## Project Structure

```
src/app/
  components/
    atoms/         -- Badge, Toast, ProgressBar, SearchInput, IconButton
    molecules/     -- RequirementCard, StatsCard, FilterBar, AiSuggestionBox
    organisms/     -- RequirementList, CategoryHeader, CategorySidebar, DashboardGrid
    templates/     -- MainLayout
    pages/         -- DashboardPage, CategoryPage
  models/          -- TypeScript interfaces
  pipes/           -- SafeHtmlPipe
  services/        -- AsvsData, Assessment, Auth, Export, AiGuide
src/assets/
  asvs-data.json   -- All ASVS requirements
src/environments/  -- Dev and prod configs
```

## Build

```bash
ng build                           # dev build
ng build --configuration production # prod build
```

## License

Educational project. ASVS data from [OWASP ASVS v4.0.3](https://github.com/OWASP/ASVS), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
