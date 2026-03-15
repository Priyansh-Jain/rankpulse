<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Stripe-Billing-635BFF?logo=stripe&logoColor=white" alt="Stripe" />
  <img src="https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" />
</p>

<h1 align="center">📊 RankPulse</h1>

<p align="center">
  <strong>Multi-Datacenter SEO Rank Tracking & AI Visibility Platform</strong>
  <br />
  Track your Google rankings across 15 datacenters with consensus algorithm precision.<br />
  Monitor AI search visibility in ChatGPT, Gemini, Claude & Google AI Overviews.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-database-schema">Database</a> •
  <a href="#-deployment">Deployment</a>
</p>

---

## ✨ Features

### 🎯 Multi-Datacenter Rank Tracking
- **15 Google Datacenters** — Query rankings simultaneously across US-East, US-West, EU-Central, APAC-Tokyo, and more
- **Consensus Algorithm** — Weighted median ranking computed from all datacenter responses with confidence scores and variance analysis
- **Historical Trends** — Visualize rank movements over 7/30/90 day periods with interactive Recharts graphs
- **Rank Movers** — Identify top gainers and losers at a glance with real-time position changes

### ⚡ Instant SERP Check
- **On-Demand Verification** — Check any keyword's position across all datacenters in real-time with live progress tracking
- **SERP Preview** — See the actual Google search results with position highlighting
- **Datacenter Spread Visualization** — Visual spread of how rankings differ per datacenter with response times
- **Rate Limiting & Usage Tracking** — Built-in cooldowns and monthly usage limits per plan

### 🤖 AI Search Visibility (GEO Score)
- **Generative Engine Optimization** — Analyze any URL for AI-readiness scoring
- **Radar Chart Analysis** — Entity density, structured data, content modularity, and FAQ coverage
- **Actionable Recommendations** — Get specific suggestions to improve AI citation likelihood
- **LLM Mention Tracking** — Monitor brand citations across ChatGPT, Claude, Perplexity, and Gemini

### 📈 Index Health Monitoring
- **Bulk URL Checking** — Track up to 300 URLs per project for indexing status via Supabase Edge Functions
- **Status Tracking** — Real-time status (indexed, not indexed, pending, blocked, error) with reasons
- **Cached View Links** — Quick access to Google's cached version of your pages
- **Batch Operations** — Check all pending URLs at once with optimistic UI updates

### 🔔 Smart Alerts
- **Rank Change Notifications** — Automatic alerts when keywords move above configurable thresholds
- **Multi-Channel Delivery** — Email, Slack, Discord, and custom webhook support
- **Alert Management** — Filter, mark read/unread, bulk operations, and direct navigation to affected monitors

### 💳 Billing & Subscriptions
- **3-Tier Pricing** — Free (10 keywords), Pro ($10/mo, 500 keywords), Enterprise (custom)
- **Stripe Integration** — Checkout sessions, customer portal, and webhook-driven subscription lifecycle
- **Usage Tracking** — Real-time keyword and project usage with visual progress bars
- **Plan Enforcement** — Server-side limit validation via Supabase RPC functions

### 🌐 Programmatic SEO Pages
- **SEO Glossary** — 50+ SEO terms with individual pages (`/glossary/:slug`)
- **Tool Comparisons** — "RankPulse vs X" comparison pages (`/compare/:slug`)
- **Use Case Examples** — Real-world SEO tracking scenarios (`/examples/:slug`)
- **Integration Pages** — Platform integration guides (`/integrations/:slug`)
- **Best Tools Lists** — Curated "Best X Tools" directory pages (`/best/:slug`)
- **Persona Pages** — Industry-specific landing pages (`/for/:slug`)
- **Free SERP Checker** — Public tool page for lead generation (`/tools/serp-checker`)

### 🎬 Video Generation
- **Remotion Integration** — Programmatic explainer video generation with animated scenes
- **Multi-Scene Compositions** — 7 pre-built scene components for product showcases

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript 5.5, Vite 5 |
| **Styling** | Tailwind CSS 3.4 with custom design system (dark mode, Outfit + JetBrains Mono fonts) |
| **Routing** | React Router v7 with lazy-loaded routes and auth guards |
| **Charts** | Recharts (line, bar, radar, area charts) |
| **Video** | Remotion (programmatic video generation) |
| **Backend** | Supabase (PostgreSQL, Auth, Edge Functions, Row Level Security) |
| **Payments** | Stripe (Checkout, Customer Portal, Webhooks) |
| **Error Tracking** | Sentry (browser tracing, session replay) |
| **Deployment** | Vercel (with security headers, CSP, SPA rewrites) |
| **Testing** | Vitest + Testing Library (unit + component tests) |
| **Linting** | ESLint 9 with React hooks and refresh plugins |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    VERCEL (CDN + Edge)                   │
│  ┌───────────────────────────────────────────────────┐  │
│  │          React SPA (Vite + React Router)          │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │ Landing  │ │Dashboard │ │  Protected App   │  │  │
│  │  │  Pages   │ │ (Auth)   │ │  (Auth Guards)   │  │  │
│  │  └──────────┘ └──────────┘ └──────────────────┘  │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │ SEO/pSEO │ │   GEO    │ │   Remotion       │  │  │
│  │  │  Pages   │ │  Score   │ │   Video Gen      │  │  │
│  │  └──────────┘ └──────────┘ └──────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼──────────────────────────────┐
│                   SUPABASE PLATFORM                      │
│  ┌──────────────┐ ┌──────────────┐ ┌────────────────┐   │
│  │   Auth        │ │  PostgreSQL  │ │ Edge Functions │   │
│  │  (email/pwd)  │ │  (15+ tables)│ │  (8 functions) │   │
│  └──────────────┘ └──────────────┘ └────────┬───────┘   │
│                                              │           │
│  ┌──────────────┐ ┌──────────────┐          │           │
│  │  Row Level   │ │   Realtime   │          │           │
│  │  Security    │ │  Subscriptions│          │           │
│  └──────────────┘ └──────────────┘          │           │
└─────────────────────────────────────────────┼───────────┘
                                              │
                      ┌───────────────────────▼───────────┐
                      │         EXTERNAL SERVICES          │
                      │  ┌────────┐  ┌──────────────────┐ │
                      │  │ Stripe │  │  Google SERPs    │ │
                      │  │  API   │  │  (15 DCs)        │ │
                      │  └────────┘  └──────────────────┘ │
                      └───────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A [Supabase](https://supabase.com) project
- (Optional) [Stripe](https://stripe.com) account for billing
- (Optional) [Sentry](https://sentry.io) DSN for error tracking

### Installation

```bash
# Clone the repository
git clone https://github.com/Priyansh-Jain/rankpulse.git
cd rankpulse

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

### Environment Variables

```env
# Required — Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Optional — Error Tracking
VITE_SENTRY_DSN=your-sentry-dsn-here
```

### Development

```bash
# Start dev server (http://localhost:5173)
npm run dev

# Type checking
npm run typecheck

# Linting
npm run lint

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Production build
npm run build

# Preview production build
npm run preview
```

### Database Setup

Apply the Supabase migrations in order:

```bash
# Navigate to your Supabase project and apply migrations
# Migrations are in supabase/migrations/ (001 through 019)
supabase db push
```

### Deploy Edge Functions

```bash
# Deploy all 8 edge functions
supabase functions deploy api
supabase functions deploy indexing-check
supabase functions deploy scheduled-checker
supabase functions deploy serp-check
supabase functions deploy stripe-checkout
supabase functions deploy stripe-webhook
supabase functions deploy validate-domain
supabase functions deploy validate-email
```

---

## 📁 Project Structure

```
rankpulse/
├── public/                     # Static assets
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.tsx                 # Root router with 30+ lazy-loaded routes
│   ├── main.tsx                # Entry point (Sentry init, error boundary)
│   ├── index.css               # Global styles & design tokens
│   ├── components/
│   │   ├── auth/               # Login/register forms
│   │   ├── dashboard/          # StatCard, RankTrendChart, DatacenterSpread...
│   │   ├── instant-check/      # ConsensusCard, DatacenterResults, SERPPreview
│   │   ├── landing/            # DashboardPreview hero component
│   │   ├── layout/             # DashboardLayout, Header, Sidebar
│   │   ├── rank-tracker/       # Monitor cards, keyword tables
│   │   ├── seo/                # SEOHead, JsonLd structured data
│   │   └── ui/                 # Button, Card, Modal, Toast, EmptyState
│   ├── contexts/
│   │   ├── AuthContext.tsx      # Supabase auth state management
│   │   ├── DashboardContext.tsx # Dashboard data fetching & aggregation
│   │   ├── InstantCheckContext.tsx # Instant SERP check orchestration
│   │   ├── AppStatsContext.tsx  # Global app statistics
│   │   └── ToastContext.tsx     # Toast notification system
│   ├── data/                   # Static data for pSEO pages
│   │   ├── glossary.ts         # 50+ SEO term definitions
│   │   ├── comparisons.ts      # Tool comparison data
│   │   ├── integrations.ts     # Integration guides
│   │   ├── examples.ts         # Use case examples
│   │   ├── personas.ts         # Industry persona content
│   │   ├── curation.ts         # Best tools directory data
│   │   └── algorithmUpdates.ts # Google algorithm update history
│   ├── lib/
│   │   ├── supabase.ts         # Supabase client initialization
│   │   ├── utils.ts            # Date formatting, URL canonicalization
│   │   ├── export.ts           # CSV/PDF export utilities
│   │   ├── fetchWithRetry.ts   # HTTP retry logic with backoff
│   │   ├── forecasting.ts      # Rank trend forecasting algorithms
│   │   ├── emailValidation.ts  # Email validation utilities
│   │   └── webhookValidation.ts # Webhook URL validation
│   ├── pages/
│   │   ├── DashboardPage.tsx   # Main analytics dashboard
│   │   ├── ProjectsPage.tsx    # Project management (CRUD)
│   │   ├── MonitorsPage.tsx    # Keyword monitor listing
│   │   ├── InstantCheckPage.tsx # On-demand SERP checking
│   │   ├── GEOScorePage.tsx    # AI readiness scoring
│   │   ├── IndexingPage.tsx    # URL index health tracking
│   │   ├── AlertsPage.tsx      # Notification center
│   │   ├── BillingPage.tsx     # Stripe subscription management
│   │   ├── LandingPage.tsx     # Marketing landing page (1274 lines)
│   │   ├── VideoPage.tsx       # Remotion video player
│   │   └── seo/                # 13 programmatic SEO pages
│   ├── types/
│   │   └── database.ts         # Full Supabase schema types (1180+ lines)
│   └── video/                  # Remotion compositions & scenes
├── supabase/
│   ├── functions/              # 8 Deno edge functions
│   │   ├── api/                # Public REST API
│   │   ├── serp-check/         # Google SERP querying
│   │   ├── indexing-check/     # URL indexation verification
│   │   ├── scheduled-checker/  # Cron-based rank checking
│   │   ├── stripe-checkout/    # Stripe session creation
│   │   ├── stripe-webhook/     # Stripe event handling
│   │   ├── validate-domain/    # Domain reachability check
│   │   └── validate-email/     # Email validation
│   └── migrations/             # 19 SQL migrations
├── vercel.json                 # Vercel config (CSP, HSTS, security headers)
├── tailwind.config.js          # Custom design system
├── vite.config.ts              # Vite build configuration
└── vitest.config.ts            # Test configuration
```

---

## 🗄 Database Schema

The PostgreSQL database contains **20+ tables** managed through 19 sequential migrations:

```mermaid
erDiagram
    profiles ||--o{ projects : owns
    profiles ||--o{ subscriptions : has
    profiles ||--o{ api_keys : creates
    projects ||--o{ monitors : contains
    projects ||--o{ indexed_urls : tracks
    projects ||--o{ competitors : benchmarks
    projects ||--o{ annotations : annotates
    monitors ||--o{ rankings : records
    monitors ||--o{ consensus_positions : computes
    monitors ||--o{ instant_checks : triggers
    monitors ||--o{ alerts : generates
    monitors ||--o{ serp_snapshots : captures
    monitors }o--o{ keyword_tags : tagged_with
    competitors ||--o{ competitor_rankings : tracks

    profiles {
        uuid id PK
        string hid
        string email
        enum plan
        int keyword_limit
        string stripe_customer_id
    }

    monitors {
        uuid id PK
        string keyword
        string canonical_url
        enum device
        string locale
        int search_volume
    }

    consensus_positions {
        uuid id PK
        int consensus_position
        float confidence
        float variance
        int datacenter_count
    }

    rankings {
        uuid id PK
        int position
        string datacenter
        string url_found
        jsonb raw_data
    }
```

### Key Tables

| Table | Purpose |
|-------|---------|
| `profiles` | User accounts with plan limits and Stripe customer IDs |
| `projects` | Domain-scoped containers for keywords and URLs |
| `monitors` | Individual keyword tracking configs (device, locale, search engine) |
| `rankings` | Per-datacenter rank positions with raw SERP data |
| `consensus_positions` | Computed median rankings with confidence & variance |
| `indexed_urls` | URL indexation status tracking with cached links |
| `alerts` / `alert_settings` | Notification rules and delivery history |
| `subscriptions` / `subscription_plans` | Stripe-synced billing state |
| `competitors` / `competitor_rankings` | Competitor benchmarking data |
| `llm_mentions` | AI platform citation tracking (ChatGPT, Claude, Gemini) |
| `geo_scores` | GEO optimization analysis results |
| `serp_snapshots` | Full SERP capture with feature detection |
| `annotations` | Manual and algorithm update timeline markers |
| `report_schedules` | Automated report delivery configuration |

---

## 🔒 Security

- **Row Level Security (RLS)** — All Supabase tables enforce user-scoped access policies
- **Content Security Policy** — Strict CSP headers configured in `vercel.json`
- **HSTS** — HTTP Strict Transport Security with 2-year max-age and preload
- **Security Headers** — `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy`
- **Auth Guards** — Protected routes redirect unauthenticated users to login
- **API Key Scoping** — Rate-limited keys with configurable scopes and expiration
- **Webhook Validation** — Stripe webhook signature verification

---

## 🚢 Deployment

### Vercel (Frontend)

1. Connect your GitHub repo to [Vercel](https://vercel.com)
2. Add environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
3. Deploy — Vercel auto-detects Vite and applies `vercel.json` config

### Supabase (Backend)

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Apply migrations: `supabase db push`
3. Deploy edge functions: `supabase functions deploy`
4. Set function secrets for Stripe keys

---

## 📊 Pricing Plans

| Feature | Free | Pro ($10/mo) | Enterprise |
|---------|------|-------------|------------|
| Keywords | 10 | 500 | Unlimited |
| Projects | 1 | 20 | Unlimited |
| Instant Checks | 3/month | Unlimited | Unlimited |
| Datacenter Coverage | 5 DCs | 15 DCs | 15 DCs |
| AI Visibility | Basic | Full Suite | Full Suite |
| Alerts | Email | Slack + Email | Custom |
| API Access | ✗ | ✓ | ✓ |
| White-label Reports | ✗ | ✗ | ✓ |
| SSO/SAML | ✗ | ✗ | ✓ |

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server on `localhost:5173` |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run ESLint across the project |
| `npm test` | Run Vitest test suite |
| `npm run test:watch` | Run tests in watch mode |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'Add my feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is proprietary. All rights reserved.

---

<p align="center">
  Built with ❤️ by <strong>Priyansh Jain</strong>
  <br />
  <em>Multi-datacenter SEO intelligence for the AI search era.</em>
</p>
