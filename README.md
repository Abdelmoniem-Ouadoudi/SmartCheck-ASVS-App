# 🛡️ SmartCheck ASVS — OWASP ASVS Compliance Dashboard

An interactive Angular application for managing and tracking compliance with the **OWASP Application Security Verification Standard (ASVS)**. This dashboard helps security teams, developers, and auditors assess application security requirements across 14 categories with 300+ verification requirements.

---

## ✨ Features

### 📊 **Assessment Dashboard**
- Real-time compliance overview with visual stats
- Category-by-category breakdown
- Pass/Fail/N/A/Unreviewed status tracking
- Automatic percentage calculations
- Live compliance progress bar

### 🔍 **Requirement Management**
- Browse 300+ ASVS verification requirements
- Organized into 14 security categories:
  - Architecture, Design & Threat Modeling
  - Authentication
  - Session Management
  - Access Control
  - Input Validation & Output Encoding
  - Cryptography at Rest
  - Error Handling & Logging
  - Data Protection
  - Communication Security
  - Malicious Code
  - Business Logic
  - Files & Resources
  - API & Web Service
  - Configuration
- Expandable requirement cards with detailed descriptions
- ASVS Level badges (L1, L2, L3)
- CWE and NIST reference mapping
- Search and filter by level, area, or keyword

### 🤖 **AI-Powered Implementation Guides** ⭐ NEW
- Click **"How to implement"** on any requirement
- Get production-ready implementation guidance powered by **Groq AI (Llama 3.3 70B)**
- Structured guide includes:
  - 💡 **Implementation Logic** — Why it matters + core approach
  - 🖥️ **Backend Code Examples** (Spring Boot / Java)
  - 🌐 **Frontend Code Examples** (Angular)
  - ⚠️ **Common Pitfalls** — 2 mistakes developers make
  - 🧪 **Testing Hints** — Quick verification methods (curl, DevTools, etc.)
- Markdown rendering with syntax highlighting
- Copy-to-clipboard for sharing with your team
- Smart fallback: If AI API is unavailable, shows a realistic demo guide (proves feature works end-to-end for demonstrations)
- Toast notifications for API status

### 📝 **Assessment Tracking**
- Tri-state status toggle: Pass / Fail / N/A
- Developer notes field for each requirement (with auto-save)
- Local storage persistence (no backend required)
- Project metadata (name, assessor, timestamps)
- Assessment history tracking

### 📤 **Export Capabilities**
- **CSV Export**: Full requirement list with statuses
- **PDF Report**: Branded compliance report (print-friendly)
- Summary statistics included in exports

### 🎨 **Modern UI/UX**
- Atomic Design architecture (Atoms → Molecules → Organisms → Pages)
- Clean, indigo-themed interface
- Smooth animations and transitions
- Responsive layout (desktop & tablet optimized)
- Material Symbols icons
- Fixed sidebar navigation with active state highlighting

### 🔐 **Authentication**
- Mock authentication system (3 demo accounts)
- Session management with route guards
- Role-based demo accounts: `admin`, `developer`, `auditor`

---

## 🛠️ Tech Stack

| Layer               | Technology                          |
|---------------------|-------------------------------------|
| **Framework**       | Angular 14.2                        |
| **Language**        | TypeScript 4.7                      |
| **State Management**| RxJS 7.5 + LocalStorage             |
| **Routing**         | Angular Router with Guards          |
| **HTTP Client**     | Angular HttpClient                  |
| **AI Integration**  | Groq API (Llama 3.3 70B via OpenAI-compatible endpoint) |
| **Markdown Parsing**| marked 4.3                          |
| **Styling**         | SCSS (inline component styles)      |
| **Icons**           | Material Symbols Outlined (Google Fonts) |
| **Build Tool**      | Angular CLI 14.2.13                 |
| **Deployment**      | Vercel-ready                        |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm 8+
- Angular CLI 14+ (`npm install -g @angular/cli`)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd owasp-asvs-app

# Install dependencies
npm install

# Start development server
ng serve

# Open browser
# Navigate to http://localhost:4200
```

### Default Login Credentials

| Username   | Password  | Role      |
|------------|-----------|-----------|
| `admin`    | `admin`   | Admin     |
| `developer`| `dev123`  | Developer |
| `auditor`  | `audit123`| Auditor   |

---

## 🔑 AI Feature Configuration

The **"How to implement"** feature uses the Groq API. To enable it:

### 1. Get a Free Groq API Key
- Visit [https://console.groq.com](https://console.groq.com)
- Sign up and create an API key
- Copy your key (starts with `gsk_...`)

### 2. Add the Key to Your Environment

**Option A: For Development**

Edit `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  aiApiKey: 'YOUR_GROQ_API_KEY_HERE',
  aiModel: 'llama-3.3-70b-versatile',
  aiApiUrl: 'https://api.groq.com/openai/v1/chat/completions'
};
```

**Option B: For Production (Vercel/Netlify)**

Edit `src/environments/environment.prod.ts` with your key, then deploy.

> ⚠️ **Security Note**: The API key will be visible in the compiled JavaScript bundle. For production apps, use a backend proxy. For demos/school projects, this is acceptable — just regenerate the key after your presentation.

### 3. Restart the Dev Server

```bash
# Stop the server (Ctrl+C)
ng serve
```

---

## 📦 Build & Deployment

### Development Build
```bash
npm run build
# Output: dist/owasp-asvs-app/
```

### Production Build
```bash
ng build --configuration production
# Output: dist/owasp-asvs-app/ (optimized)
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Or connect your GitHub repo to Vercel for auto-deploy on push
```

**Important**: Vercel uses `environment.prod.ts`. Make sure your API key is set there before deploying.

---

## 📁 Project Structure

```
owasp-asvs-app/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── atoms/              # Badge, Toast, ProgressBar, SearchInput, IconButton
│   │   │   ├── molecules/          # RequirementCard, StatsCard, FilterBar, AiSuggestionBox
│   │   │   ├── organisms/          # RequirementList, CategoryHeader, CategorySidebar, DashboardGrid
│   │   │   ├── templates/          # MainLayout
│   │   │   └── pages/              # DashboardPage, CategoryPage, LoginPage
│   │   ├── guards/                 # AuthGuard
│   │   ├── models/                 # TypeScript interfaces (ASVSRequirement, AssessmentStatus, etc.)
│   │   ├── pipes/                  # SafeHtmlPipe
│   │   ├── services/
│   │   │   ├── asvs-data.service.ts        # Loads and queries ASVS data
│   │   │   ├── assessment.service.ts       # Tracks pass/fail/na statuses
│   │   │   ├── auth.service.ts             # Mock authentication
│   │   │   ├── export.service.ts           # CSV/PDF export
│   │   │   └── ai-guide.service.ts         # AI implementation guide generator
│   │   ├── app-routing.module.ts
│   │   ├── app.module.ts
│   │   └── app.component.ts
│   ├── assets/
│   │   └── asvs-data.json          # 300+ ASVS requirements (2128 lines)
│   ├── environments/
│   │   ├── environment.ts          # Dev config (API key goes here)
│   │   └── environment.prod.ts     # Production config
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🎯 Key User Flows

### 1. Assess a Requirement
1. Login with demo credentials
2. Navigate to a category (e.g., "Authentication")
3. Expand a requirement card
4. Toggle status: Pass / Fail / N/A
5. Add notes in the textarea (auto-saves after 500ms)
6. View live stats update in the sidebar and header

### 2. Generate an Implementation Guide
1. Expand any requirement card
2. Click **"How to implement"** button (with lightbulb icon)
3. Panel slides in from the right
4. AI generates a structured guide in ~2-3 seconds
5. Read the guide, copy Markdown, or close the panel
6. If API fails, a fallback demo guide is shown with a toast notification

### 3. Export Assessment
1. Click "Export CSV" or "Export PDF" on the dashboard
2. CSV: Downloads a file with all requirements + statuses
3. PDF: Opens a print dialog with a branded report

---

## 🧪 Testing the AI Feature

### Scenario A: API Works
- Click "How to implement" on any requirement
- **Expected**: 
  - Spinner with "Generating implementation guide..."
  - Toast notification (green): "Guide Generated"
  - Panel shows AI-generated content with 5 sections
  - Copy button works

### Scenario B: API Key Missing
- Set `aiApiKey: ''` in `environment.ts`
- Click "How to implement"
- **Expected**:
  - Toast notification (amber): "API key not configured"
  - Panel shows fallback demo guide
  - Yellow banner at top: "Showing offline demo guide — AI API was unavailable"

### Scenario C: API Rate Limit Hit
- Exceed Groq's free tier limits
- **Expected**:
  - Toast notification (amber): "AI API Unavailable — [rate limit message]"
  - Fallback guide still renders
  - Feature proves it works end-to-end

---

## 🤝 Contributing

This is a student project for the ISGA (Institut Supérieur de Génie Appliqué) Angular course. Contributions, feedback, and forks are welcome!

### Development Guidelines
- Follow Atomic Design principles
- Keep components inline-styled and self-contained
- Use TypeScript strict mode
- Add JSDoc comments for complex functions
- Test on Chrome, Firefox, and Safari

---

## 📄 License

This project is for educational purposes. ASVS data is sourced from [OWASP ASVS v4.0.3](https://github.com/OWASP/ASVS) and is licensed under [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

---

## 🙏 Acknowledgments

- **OWASP ASVS** — Security verification standard
- **Groq** — Fast AI inference infrastructure
- **Angular Team** — Framework and developer tools
- **ISGA** — Educational institution and project sponsor

---

## 📧 Contact

- **Author**: [Your Name]
- **Course**: Angular Advanced Development
- **Institution**: ISGA (Institut Supérieur de Génie Appliqué)
- **Year**: 2026

---

**✨ Built with Angular, Powered by AI, Secured by OWASP**
