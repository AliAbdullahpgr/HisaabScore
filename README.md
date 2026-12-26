<div align="center">

# HisaabScore

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-15.3-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![GitHub stars](https://img.shields.io/github/stars/AliAbdullahpgr/HisaabScore?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/HisaabScore/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/AliAbdullahpgr/HisaabScore?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/HisaabScore/network/members)

<br/>

**Alternative credit scoring for freelancers, gig workers, and informal merchants, built from bills, receipts, and everyday transactions.**

Live app: [https://hisaabscore.vercel.app](https://hisaabscore.vercel.app)

<br/>

[Overview](#overview) &nbsp;•&nbsp; [Screenshots](#screenshots) &nbsp;•&nbsp; [Features](#features) &nbsp;•&nbsp; [Requirements](#requirements) &nbsp;•&nbsp; [Quick Start](#quick-start) &nbsp;•&nbsp; [Repository Layout](#repository-layout)

</div>

---

## Overview

HisaabScore is a Next.js application that helps people without traditional credit history build a financial profile from documents and transaction records. Informal workers, freelancers, small merchants, and gig earners can upload receipts, utility bills, and wallet statements, then review income, expenses, and an alternative credit score on a 0 to 1000 scale.

The product combines Firebase Authentication, Firestore user data, document upload, Gemini-assisted transaction extraction, manual transaction entry, dashboard analytics, credit report generation, and PDF export.

The score is an alternative model for financial inclusion and product experimentation. It is not a FICO score and does not replace a regulated credit bureau score.

| Factor | Weight | What it measures |
| --- | ---: | --- |
| Bill payment history | 30% | Regular rent, utility, mobile, and other recurring payments |
| Income consistency | 25% | Stability of earning patterns over time |
| Expense management | 20% | Spending discipline and income-to-expense balance |
| Financial growth | 15% | Income trend across months |
| Transaction diversity | 10% | Variety of income sources, merchants, and categories |

| Score | Grade | Meaning |
| ---: | --- | --- |
| 800-1000 | A | Excellent alternative credit profile |
| 700-799 | B+ | Strong profile |
| 600-699 | B | Fair profile |
| 500-599 | C | Needs improvement |
| Below 500 | D | High-risk profile |

## Screenshots

<div align="center">

| ![Landing page](docs/screenshots/01-landing.png) | ![Login](docs/screenshots/02-login.png) |
| --- | --- |
| Landing page | Login |
| ![Sign up](docs/screenshots/03-signup.png) | ![Dashboard](docs/screenshots/05-dashboard.png) |
| Sign up | Dashboard with live alternative credit score |
| ![Transactions](docs/screenshots/04-transactions.png) | ![Documents](docs/screenshots/06-documents.png) |
| Transaction history and filters | Document upload |

![Generated credit report](docs/screenshots/07-reports.png)

Generated credit report after scoring the signed-in user's transactions.

</div>

## Features

### Account and access

- Email and password sign-up, login, password reset, and email verification
- Protected application routes for signed-in, verified users
- Profile, email, password, data reset, and account deletion in Settings

### Financial records

- Document upload for JPG, PNG, and PDF receipts, bills, and statements
- Gemini-assisted transaction extraction from uploaded documents
- Manual transaction entry for cash payments and records that were not uploaded
- Search, type, and category filters on the transaction history

### Scoring and reports

- Alternative credit score on a 0 to 1000 scale from five weighted factors
- Dashboard cards for income, expenses, savings, score, and pending items
- Charts for monthly cash flow, income versus expense, balance trend, category breakdown, and expense distribution
- Credit report generation with score, grade, and history
- PDF download of a generated credit report
- In-app finance chat that answers questions from the signed-in user's transactions

### Platform

- Responsive layout for desktop and mobile
- Light and dark theme support
- Firestore collections scoped under each user
- Optional local Firebase Auth and Firestore emulators for development without a live project

## Requirements

| Requirement | Details |
| --- | --- |
| **Runtime** | Node.js 18 or later |
| **Package manager** | npm |
| **Auth and database** | Firebase project with Authentication and Firestore, or local emulators |
| **Gemini features** | Google Gemini API key in `GOOGLE_GENAI_API_KEY` |
| **Optional tooling** | Firebase CLI and Java for Firestore emulator and rules deployment |
| **Local URL** | [http://localhost:9003](http://localhost:9003) |

### Environment variables

Copy [`.env.example`](.env.example) to `.env.local`. Keep real secrets out of git.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public app URL used in verification links |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | For live Firebase | Firebase web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | For live Firebase | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | For live Firebase | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | For live Firebase | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | For live Firebase | Firebase sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | For live Firebase | Firebase web app ID |
| `FIREBASE_PROJECT_ID` | For server routes | Admin SDK project ID |
| `FIREBASE_CLIENT_EMAIL` | For live server routes | Admin SDK service account email |
| `FIREBASE_PRIVATE_KEY` | For live server routes | Admin SDK private key |
| `GOOGLE_GENAI_API_KEY` | For Gemini extraction, chat, and reports | Gemini API key |
| `NEXT_PUBLIC_USE_FIREBASE_EMULATOR` | Local demo only | Set to `true` to use Auth and Firestore emulators |
| `FIRESTORE_EMULATOR_HOST` | Local demo only | Firestore emulator host, typically `127.0.0.1:8080` |
| `FIREBASE_AUTH_EMULATOR_HOST` | Local demo only | Auth emulator host, typically `127.0.0.1:9099` |

If the Firebase client variables are unset, the app falls back to the committed web config in `src/firebase/config.ts`. Server routes that use the Admin SDK still need Admin credentials or the local emulator.

## Quick Start

### Live Firebase project

```bash
git clone https://github.com/AliAbdullahpgr/HisaabScore.git
cd HisaabScore
npm install
cp .env.example .env.local
```

Edit `.env.local` with your Firebase and Gemini values, then start the app:

```bash
npm run dev
```

Open [http://localhost:9003](http://localhost:9003), create an account, verify the email, and sign in.

Optional Firestore rules and indexes:

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### Local emulator demo

This path runs Auth and Firestore locally. It is useful when live Admin credentials are not available.

1. Start the emulators in one terminal:

```bash
npx firebase-tools emulators:start --only auth,firestore --project hisaabscore
```

2. Put the emulator flags in `.env.local`:

```env
NEXT_PUBLIC_APP_URL=http://localhost:9003
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
FIREBASE_PROJECT_ID=hisaabscore
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
```

3. Start the app in another terminal:

```bash
npm install
npm run dev
```

4. Sign up at [http://localhost:9003/signup](http://localhost:9003/signup). The Auth emulator stores the verification message; open the emulator verification link, then use the dashboard, transactions, documents, and reports pages.

If `GOOGLE_GENAI_API_KEY` is unset, report generation uses the same weighted factor model as the dashboard so a local score can still be produced.

### Other scripts

```bash
npm run build
npm run start
npm run typecheck
npm run genkit:dev
npm run genkit:watch
```

`npm run build` was verified against this repository. The development server listens on port `9003`.

## Repository Layout

```text
HisaabScore/
├── docs/                      Project notes and README screenshots
│   └── screenshots/           Desktop captures of the running app
├── documentation/             Implementation, auth, and deployment notes
├── public/                    Static landing-page artwork
├── scripts/                   Animation and performance helper scripts
├── src/
│   ├── ai/                    Gemini / Genkit scoring, extraction, and chat flows
│   ├── app/                   Next.js App Router pages and API routes
│   │   ├── (auth)/            Login, signup, verification, and password reset
│   │   ├── (app)/             Dashboard, transactions, documents, reports, settings
│   │   └── api/               Authenticated profile, document, scoring, chat, report, and PDF endpoints
│   ├── components/            App chrome, charts, score gauge, and UI primitives
│   ├── firebase/              Client Firebase initialization and hooks
│   ├── hooks/                 Shared React hooks
│   └── lib/                   Credit analysis, auth helpers, Firebase helpers, PDF generation
├── firestore.rules            Per-user Firestore access rules
├── firestore.indexes.json     Firestore index config
├── firebase.json              Firebase hosting, rules, and emulator ports
├── .env.example               Documented environment variable template
└── package.json               App scripts and dependencies
```

## Core Components

- `src/app/page.tsx` - Public landing page
- `src/app/(auth)/` - Sign-up, login, email verification, and password reset
- `src/app/(app)/dashboard/page.tsx` - Income, expense, savings, and score overview
- `src/app/(app)/transactions/page.tsx` - Transaction history, filters, and manual entry
- `src/app/(app)/documents/page.tsx` - Document upload and processing status
- `src/app/(app)/reports/page.tsx` - Credit report generation and PDF download
- `src/lib/credit-analysis.ts` - Deterministic factor scoring from transactions
- `src/ai/flows/extract-transactions-from-document.ts` - Document-to-transaction extraction
- `src/ai/flows/calculate-credit-score.ts` - Report scoring and Firestore persistence
- `src/ai/flows/finance-chat.ts` - Transaction-aware finance assistant
- `src/app/api/generate-report/route.ts` - Authenticated server report generation endpoint
- `src/app/api/generate-pdf/route.ts` - Authenticated server PDF export endpoint
- `src/app/api/extract-transactions/route.ts` - Authenticated document extraction endpoint
- `src/lib/auth/require-auth.ts` - Firebase ID token verification for API routes
- `firestore.rules` - Owner-only reads; score and report writes are server-only

## Documentation

Additional notes live in [`documentation/`](documentation/README.md) and [`docs/`](docs/).

- [Documentation index](documentation/README.md)
- [Alternative credit scoring](documentation/ALTERNATIVE_CREDIT_SCORING.md)
- [Deployment guide](documentation/DEPLOYMENT_GUIDE.md)
- [Manual transaction entry](documentation/MANUAL_TRANSACTION_ENTRY.md)

## Contributing

Contributions are welcome.

- Report bugs with steps, screenshots, and environment details
- Keep secrets in `.env.local` and out of commits
- Prefer focused pull requests with a short description of the change
- Run `npm run build` before opening a pull request

## License

No license file is currently included in this repository. Add an explicit license before distributing or reusing the project outside its current ownership context.

---

<div align="center">

**HisaabScore** · [Live app](https://hisaabscore.vercel.app) · [Source](https://github.com/AliAbdullahpgr/HisaabScore)

</div>
