# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 0
**Shipped today:** Assignment received but could not start due to prior commitments.
**Learned:** —
**Stuck on:** —
**Tomorrow:** Read the brief thoroughly and plan the week.

## Day 2 — 2026-12-16
**Hours worked:** 0
**Shipped today:** Read the full brief. Noted all 6 MVP requirements and mandatory files.
**Learned:** The cost engine must be deterministic — no AI in the math. Only the intake parser uses LLM.
**Stuck on:** Deciding between Anthropic and Groq for the intake parser.
**Tomorrow:** Start the project setup.

## Day 3 — 2026-12-17
**Hours worked:** 0
**Shipped today:** Planned the full stack: Next.js + Supabase + Groq + Vercel.
**Learned:** Groq has a free tier and is fast enough for structured extraction — no credit card needed.
**Stuck on:** —
**Tomorrow:** Initialize repo, set up CI, write pricing and model tier docs.

## Day 4 — 2026-12-18
**Hours worked:** 5
**Shipped today:** Initialized Next.js project, pushed to GitHub, set up CI workflow, wrote PRICING_SOURCES.md and MODEL_TIERS.md, created Supabase project and schema, built the cost engine (lib/cost-engine.ts) with all 5 savings levers.
**Learned:** Next.js 16 cacheComponents conflicts with dynamic Supabase fetches — had to disable it.
**Stuck on:** Supabase permissions — service_role needed explicit GRANT on tables.
**Tomorrow:** Build the workload form UI, intake parser API route, report page.

## Day 5 — 2026-12-19
**Hours worked:** 6
**Shipped today:** Built WorkloadForm component with localStorage persistence, intake parser at /api/intake using Groq (Llama 3.1 8B) with Zod validation and fallback, /api/calculate route, report page with per-line breakdown and lever chart, OG image generation, lead capture form and /api/leads route. Fixed uuid prerender error and Next.js caching config conflicts.
**Learned:** @vercel/og requires explicit display:flex on every element including text wrappers. uuidv4() cannot be called during SSR prerender.
**Stuck on:** Next.js 16 cacheComponents/partialPrefetching conflict required removing both config options.
**Tomorrow:** Write tests, deploy to Vercel, complete remaining markdown docs.

## Day 6 — 2026-12-20
**Hours worked:** [FILL IN]
**Shipped today:** [FILL IN — e.g. wrote tests, deployed to Vercel, completed RETRO and CUSTOMER_CONVERSATIONS]
**Learned:** [FILL IN]
**Stuck on:** [FILL IN]
**Tomorrow:** Submit.
