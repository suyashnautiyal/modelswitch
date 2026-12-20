# ModelSwitch

A free tool that tells you exactly how much you're overpaying for LLM APIs — and which models to switch to. Built for engineers and founders who picked a frontier model at launch and never revisited it.

**Live:** https://trymodelswitch.vercel.app

---

## Screenshots

### Home — Workload Input Form
![Home page with workload form](https://trymodelswitch.vercel.app/screenshot-form.png)

### Report — Cost Analysis
![Report page showing savings](https://trymodelswitch.vercel.app/screenshot-report.png)

### Report — Per-workload Breakdown & Shareable URL
![Per-workload breakdown](https://trymodelswitch.vercel.app/screenshot-breakdown.png)

---

## Quick Start

### Install and run locally

```bash
git clone https://github.com/suyashnautiyal/modelswitch.git
cd modelswitch
npm install --legacy-peer-deps
cp .env.example .env.local
# Fill in your env vars (see below)
npm run dev
```

Open http://localhost:3000

### Run tests

```bash
npm test
```

### Deploy

Push to `main` — Vercel auto-deploys on every push.

---

## Environment Variables

Create a `.env.local` file with these values:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SECRET_KEY=your_supabase_secret_key
GROQ_API_KEY=your_groq_api_key
```

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API Keys |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API Keys |
| `SUPABASE_SECRET_KEY` | Supabase → Settings → API Keys |
| `GROQ_API_KEY` | console.groq.com → API Keys |

### Supabase setup

Run this SQL in your Supabase SQL Editor:

```sql
create table reports (
  id uuid default gen_random_uuid() primary key,
  workload_input jsonb not null,
  result jsonb not null,
  created_at timestamp with time zone default now()
);

create table leads (
  id uuid default gen_random_uuid() primary key,
  report_id uuid references reports(id),
  email text not null,
  company text,
  role text,
  spend_band text,
  created_at timestamp with time zone default now()
);

GRANT SELECT, INSERT ON public.reports TO service_role;
GRANT SELECT, INSERT ON public.leads TO service_role;
```

---

## Decisions

**1. Groq (Llama 3.1 8B) over Claude/GPT-4o for the intake parser**
The intake parser is a structured extraction task — it doesn't need frontier-model reasoning. Llama 3.1 8B on Groq is free, fast (~200ms), and reliable for JSON extraction with a tight prompt. Using an economy model for the parser is consistent with what the product preaches.

**2. Deterministic cost engine — no AI in the math**
Every saving calculation is pure TypeScript math. This was a deliberate constraint from the brief, and the right call: AI-generated cost estimates would be unverifiable and untrustworthy. An engineer reading the output can trace every number back to a pricing page.

**3. Supabase over Firebase**
SQL is more natural for the reporting queries we need. Supabase's free tier includes Postgres, real-time, and a REST API — no extra setup. Firebase would have required Firestore's document model for data that is fundamentally relational.

**4. Lever interaction order: downgrade → caching → batch → routing → committed capacity**
Caching savings must be calculated on the recommended model, not the current one — otherwise you're counting savings that disappear when you switch. Committed capacity is applied last because it's a percentage discount on whatever cost remains after all other optimisations.

**5. Removed cacheComponents and partialPrefetching from Next.js config**
Next.js 16's new caching system conflicts with dynamic Supabase fetches on the report page. Removing both options lets the report page fetch live data per request, which is correct behaviour for a unique-per-report page.
