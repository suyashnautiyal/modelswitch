# Dev Log

A running log of technical decisions, blockers, and discoveries made during the ModelSwitch build.

---

## 2026-12-18

**Set up project skeleton**
Initialised Next.js 16 with TypeScript and Tailwind 4. Chose App Router — required for the OG image route and dynamic report pages. Added `.npmrc` with `legacy-peer-deps=true` immediately after the first failed `npm install` due to React 19 / peer dep conflicts.

**Cost engine design**
Decided the lever order: downgrade → caching → batch → routing → committed capacity. Caching must be calculated on the recommended model's price, not the current model — otherwise the savings double-count. Committed capacity is last because it's a flat discount on whatever cost remains.

**Supabase schema**
Two tables: `reports` (stores full workload input + result JSON) and `leads` (email capture linked to report_id). Needed explicit `GRANT SELECT, INSERT ON public.reports TO service_role` — Supabase doesn't auto-grant on new tables even with the service role key.

---

## 2026-12-19

**Intake parser — first attempt**
Started with Anthropic Claude API. Reversed the decision: the assignment requires the tool to be freely usable by reviewers, and Anthropic has no free tier. Switched to Groq (Llama 3.1 8B) — free tier, no credit card, ~200ms response time.

**Prompt iteration**
Early prompt was too vague — model returned `null` for missing fields and inconsistent key names. Fixed by: (1) listing exact valid model IDs, (2) adding an explicit rule to estimate rather than null, (3) anchoring common patterns ("long system prompt = cachedInputPercent 60-80"). Added `response_format: { type: 'json_object' }` and `temperature: 0` to eliminate markdown-wrapped JSON responses.

**uuid prerender crash**
`useState([emptyLine()])` called `uuidv4()` → `crypto.randomUUID()` during SSR prerender — not available server-side. Fixed by converting to a lazy useState initializer: `useState(() => [emptyLine()])`. The function only runs client-side.

**OG image blank**
`@vercel/og` requires `display: 'flex'` on every element, including text wrappers and inner divs. Without it, elements don't render. Added to all nodes in the JSX tree.

**Next.js 16 caching conflict**
`cacheComponents: true` (set by create-next-app template) conflicts with dynamic Supabase fetches on the report page. The error message referenced `nextConfig.cacheComponents` directly — removed both `cacheComponents` and `partialPrefetching` from `next.config.ts`.

---

## 2026-12-20

**CI pipeline**
GitHub Actions workflow runs lint, typecheck, and tests on every push. `npm ci` failed on Vercel and CI because of peer dep conflicts — `legacy-peer-deps=true` in `.npmrc` fixes both.

**Groq model names (Dec 21)**
`llama-3.1-8b-instant` and `llama-3.3-70b-versatile` both returned 404 on the free tier. Used the `/v1/models` endpoint to list available models. Switched to `openai/gpt-oss-20b` — available on the free tier and supports `response_format: json_object`.

**Customer conversations**
Talked to three people: a software architect (Claude Pro via company), a content professional (ChatGPT Plus), and a developer (Claude via company subscription). Key finding: developers on company-provided subscriptions have zero visibility into per-request costs. The tool's real audience is engineers and CTOs who see the API bill directly.

---

## Key decisions summary

| Decision | Reason |
|----------|--------|
| Groq over Anthropic for intake parser | Free tier — no barrier for reviewers |
| Deterministic cost engine | Verifiable, traceable to official pricing pages |
| Supabase over Firebase | SQL is natural for relational report/lead data |
| Next.js App Router | Required for OG image route and dynamic pages |
| Lever order: downgrade first | Caching savings must be on the new model's price |
