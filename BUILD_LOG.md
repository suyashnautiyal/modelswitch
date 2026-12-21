# Build Log

---

## 2026-12-17

**Hours worked:** 4

**What we figured out:**
Read the full brief and mapped out exactly what needed to be built — 6 MVP features, 14 markdown docs, CI/CD, tests, Supabase, Vercel deployment, and a plain-English intake parser. Decided the full stack: Next.js 16 (App Router) + Supabase + Groq + Vercel. Key constraint understood early: the cost engine must be deterministic — no AI in the math, only the intake parser uses an LLM. Chose Groq over Anthropic for the parser because Groq has a free tier and reviewers shouldn't need a paid API key to test.

---

## 2026-12-18

**Hours worked:** 5

**Shipped:**
- Initialised Next.js 16 project with TypeScript and Tailwind 4, pushed to GitHub
- Set up GitHub Actions CI (lint, typecheck, vitest)
- Wrote PRICING_SOURCES.md and MODEL_TIERS.md with manually verified pricing from official provider pages
- Created Supabase project, wrote schema for `reports` and `leads` tables
- Built the full cost engine (`lib/cost-engine.ts`) with all 5 savings levers in correct order: downgrade → caching → batch → routing → committed capacity

**Learned:** Next.js 16 ships with `cacheComponents: true` by default — conflicts with dynamic Supabase fetches on the report page. Had to remove it.

**Stuck on:** Supabase was throwing `permission denied (42501)` on every insert even though the service_role key was set correctly. Initial assumption was the key was wrong or the env var wasn't loading. After checking both, realised Supabase doesn't automatically grant INSERT/SELECT on newly created tables even to the service_role — you have to do it manually. Fixed with `GRANT SELECT, INSERT ON public.reports TO service_role` and the same for the leads table.

---

## 2026-12-19

**Hours worked:** 6

**Shipped:**
- Built `WorkloadForm` component with localStorage persistence and add/remove workload lines
- Built intake parser at `/api/intake` — Groq + Zod schema validation + graceful fallback to manual form
- Built `/api/calculate` route and wired it to the cost engine
- Built report page with per-line savings breakdown and lever bar chart
- Added OG image generation via `@vercel/og` for shareable report URLs
- Built lead capture form and `/api/leads` route with Supabase insert
- Conducted first 2 customer conversations

**Learned:** `@vercel/og` requires explicit `display: 'flex'` on every element including inner divs. `uuidv4()` crashes during SSR prerender — fixed with a lazy `useState` initializer.

**Stuck on:** Next.js 16 `cacheComponents` and `partialPrefetching` must be disabled together — removing both from config fixed the report page loading error.

---

## 2026-12-20

**Hours worked:** 4

**Shipped:**
- Completed 3rd customer conversation
- Wrote CUSTOMER_CONVERSATIONS.md, RETRO.md, ARCHITECTURE.md, GTM.md, METRICS.md, UNIT_ECONOMICS.md, LANDING_COPY.md, PROMPTS.md, TESTS.md
- Wrote and ran Vitest unit tests for the cost engine covering all 5 levers
- Deployed to Vercel, verified live URL in incognito, confirmed OG image renders correctly on report share

**Learned:** Batch pricing is the most underexplained lever — from customer conversations, developers understand it immediately once explained but have never been told it exists as an API option.

**Stuck on:** CI `npm ci` was failing on both GitHub Actions and Vercel with peer dependency errors — React 19 isn't yet marked as compatible by several packages, so npm's strict install mode rejected the tree. Running `npm install --legacy-peer-deps` locally worked fine but CI uses `npm ci` which ignores that flag. Fixed by adding `.npmrc` with `legacy-peer-deps=true` at the repo root so both local installs and CI pick up the same behaviour without changing any commands.

---

## 2026-12-21

**Hours worked:** 5

**Shipped:**
- Fixed critical production bug: Groq model `llama-3.3-70b-versatile` returned 404 on the free tier. Used `/v1/models` endpoint to list available models, switched to `openai/gpt-oss-20b`
- Fixed intake parser returning 2 workload lines for single-workload input — tightened system prompt with explicit one-line rule
- Created DEVLOG.md
- Verified all 14 required markdown files present at repo root
- Recorded demo video and submitted

**Learned:** Groq's free tier model availability changes — always verify against the `/v1/models` endpoint rather than assuming model IDs from documentation are current.

**Stuck on:** The intake parser was broken in production — Groq returned 404 for every Llama model attempted (`llama-3.1-8b-instant`, `llama-3.3-70b-versatile`). The assumption was that these were stable free-tier models based on Groq's documentation, but the free tier had changed. The error came back as a generic model not found with no hint about what was available. The fix was to call Groq's `/v1/models` endpoint with the API key to get the actual list of accessible models, then switch to `openai/gpt-oss-20b` which was available and supports `response_format: json_object`.
