# HisaabScore

**Live:** https://hisaabscore.vercel.app

HisaabScore is a Next.js application for alternative credit scoring. It helps informal workers, freelancers, small merchants, and gig economy earners build a financial profile from documents and transaction records that are often excluded from traditional credit systems.

The product combines document upload, AI-assisted transaction extraction, transaction management, dashboard analytics, credit score calculation, and PDF report generation.

## Problem

Many workers in informal or cash-heavy economies do not have enough traditional credit history to access loans, working capital, or other financial services. Standard credit scoring models usually depend on credit cards, bank loans, mortgages, and formal banking records.

HisaabScore evaluates practical financial signals such as income consistency, bill payment behavior, expense management, financial growth, and income diversity.

## Core Features

- User authentication with protected application routes
- Document upload for receipts, utility bills, statements, and related financial records
- AI-assisted transaction extraction from uploaded documents
- Transaction categorization and transaction history management
- Alternative credit scoring on a 0 to 1000 scale
- Dashboard analytics for income, expenses, net profit, score, categories, and recent activity
- PDF credit report generation for review or sharing
- Firebase-backed data storage with user-level isolation
- Responsive interface built for mobile and desktop use

## Credit Scoring Model

The application calculates an alternative credit score from five weighted factors.

| Factor | Weight | Description |
| --- | ---: | --- |
| Bill payment history | 30% | Regularity and reliability of rent, utility, mobile, and other recurring payments |
| Income consistency | 25% | Stability and predictability of earning patterns |
| Expense management | 20% | Spending discipline and income-to-expense balance |
| Financial growth | 15% | Income trend and improvement over time |
| Transaction diversity | 10% | Diversity of income sources, merchants, and categories |

Score bands:

| Score | Grade | Meaning |
| ---: | --- | --- |
| 800-1000 | A | Excellent alternative credit profile |
| 700-799 | B+ | Strong profile |
| 600-699 | B | Fair profile |
| 500-599 | C | Needs improvement |
| Below 500 | D | High-risk profile |

This score is not a FICO score or a replacement for a regulated credit bureau score. It is an alternative scoring model intended for financial inclusion, microfinance, fintech evaluation, and internal product experimentation.

## Technology Stack

- Next.js 15 with App Router
- React 18 and TypeScript
- Tailwind CSS and shadcn/ui components
- Firebase Authentication and Firestore
- Google Genkit with Gemini-based AI flows
- Zod for schema validation
- Recharts for analytics visualization
- jsPDF for report generation

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- Firebase project
- Google AI API key
- Firebase CLI if you plan to deploy Firestore rules

### Installation

```bash
git clone https://github.com/AliAbdullahpgr/HisaabScore.git
cd HisaabScore
npm install
```

### Environment Configuration

Create a `.env.local` file in the project root. Use `.env.example` as the reference.

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
GOOGLE_GENAI_API_KEY=your_google_ai_api_key
NEXT_PUBLIC_APP_URL=http://localhost:9003
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:9003`.

### Optional Firebase Setup

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
npm run genkit:dev
npm run genkit:watch
```

## Project Structure

```text
src/
  ai/
    flows/                 AI flows for extraction, categorization, scoring, and chat
    genkit.ts              Genkit configuration
  app/
    (auth)/                Authentication pages
    (app)/                 Protected application pages
    api/                   Next.js API routes
    globals.css            Global styles
    layout.tsx             Root layout
    page.tsx               Landing page
  components/
    ui/                    Shared UI primitives
    app-header.tsx         Application header
    app-sidebar.tsx        Application navigation
    score-gauge.tsx        Credit score visualization
  firebase/                Client Firebase providers and hooks
  hooks/                   Shared React hooks
  lib/
    credit-analysis.ts     Credit score factor analysis
    firebase/              Firebase utility layer
    pdf-generator.ts       Credit report PDF generation
    types.ts               Shared TypeScript types
```

## Main Application Areas

- Landing page: `src/app/page.tsx`
- Dashboard: `src/app/(app)/dashboard/page.tsx`
- Documents: `src/app/(app)/documents/page.tsx`
- Transactions: `src/app/(app)/transactions/page.tsx`
- Reports: `src/app/(app)/reports/page.tsx`
- Authentication: `src/app/(auth)/`
- AI flows: `src/ai/flows/`
- Firestore rules: `firestore.rules`

## Documentation

Additional technical notes and implementation guides are available in the `documentation/` and `docs/` directories.

Key documents:

- [Documentation index](documentation/README.md)
- [Alternative credit scoring](documentation/ALTERNATIVE_CREDIT_SCORING.md)
- [Deployment guide](documentation/DEPLOYMENT_GUIDE.md)
- [Testing guide](documentation/TESTING_GUIDE.md)
- [Manual transaction entry](documentation/MANUAL_TRANSACTION_ENTRY.md)
- [Security hardening summary](documentation/SECURITY_HARDENING_SUMMARY.md)

## Security Notes

- Keep `.env.local` out of version control.
- Use Firestore rules to enforce user-level data isolation.
- Avoid logging sensitive document contents or personally identifiable information.
- Review Firebase Authentication, Firestore, and API route permissions before production deployment.
- Treat generated credit reports as sensitive financial documents.

## Development Notes

- The local development server runs on port `9003`.
- AI features require a valid `GOOGLE_GENAI_API_KEY`.
- Firebase-backed pages require valid client Firebase configuration.
- Type checking can be run with `npm run typecheck`.
- Production readiness depends on Firebase rules, environment variables, API key restrictions, and deployment configuration.

## License

No license file is currently included in this repository. Add an explicit license before distributing or reusing the project outside its current ownership context.
