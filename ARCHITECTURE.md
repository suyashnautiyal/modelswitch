# Architecture

## System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  Home Page   │───▶│  WorkloadForm│───▶│  Report Page │  │
│  │  /           │    │  (client)    │    │  /report/[id]│  │
│  └──────────────┘    └──────┬───────┘    └──────────────┘  │
└─────────────────────────────│───────────────────────────────┘
                              │ fetch()
                 ┌────────────▼────────────┐
                 │      Next.js API Routes  │
                 │                         │
                 │  POST /api/intake       │──▶ Groq API (Llama 3.1 8B)
                 │  POST /api/calculate    │──▶ Cost Engine (pure TS)
                 │  POST /api/leads        │──▶ Supabase
                 │  GET  /api/og/[id]      │──▶ ImageResponse
                 └────────────┬────────────┘
                              │
                 ┌────────────▼────────────┐
                 │        Supabase         │
                 │   reports | leads       │
                 └─────────────────────────┘
```

## Data Flow: Plain-English Input → Final Report

1. **User types** plain-English description in the intake textarea
2. **POST /api/intake** — sends text to Groq (Llama 3.1 8B) with structured output prompt
3. **Zod validation** — response parsed and validated against schema. If invalid, falls back to manual form with error message
4. **User reviews** extracted fields (inferred values marked) and edits if needed
5. **POST /api/calculate** — sends validated workload lines to cost engine
6. **Cost engine** (`lib/cost-engine.ts`) runs deterministic math: baseline → downgrade → caching → batch → routing → committed capacity
7. **Report saved** to Supabase `reports` table, UUID returned
8. **Browser redirects** to `/report/[id]`
9. **Report page** fetches from Supabase, renders results
10. **OG image** generated at `/api/og/[id]` for social sharing

## Stack Choices

**Next.js 14 (App Router) + TypeScript**
Full-stack in one repo. API routes handle LLM calls server-side so no secrets leak to the client. TypeScript catches cost engine math bugs at compile time.

**Tailwind CSS**
Fastest way to build a consistent dark UI without a design system. No prebuilt dashboard templates — all components hand-written.

**Supabase**
Postgres-backed, free tier, instant setup. Chosen over Firebase because SQL queries are more natural for the reporting queries we need. Row-level security is available if needed later.

**Groq (Llama 3.1 8B) for intake parsing**
Free tier, fast inference (~200ms), sufficient quality for JSON extraction. The intake parser doesn't need frontier-model reasoning — it's a structured extraction task. Using an economy model here is consistent with what the product preaches.

**Vercel**
Zero-config deploy for Next.js. Edge functions for the OG image route keep image generation fast globally.

## How LLM Cost and Latency Are Bounded

- **Rate limiting:** 5 requests per IP per hour on `/api/intake` (in-memory, resets hourly)
- **Input length cap:** 2000 characters max on intake text — enforced client and server side
- **Daily spend cap:** Tracked via Groq's free tier limits. If Groq key is exhausted, the endpoint returns a clear error and the manual form remains fully functional
- **Timeout:** 10-second `AbortSignal.timeout` on the Groq fetch — if the LLM takes longer, the request fails gracefully and the user sees the manual form
- **Model choice:** Using `llama-3.1-8b-instant` (cheapest/fastest) for intake, not a frontier model

## Scaling to 10,000 Reports/Day

Current bottlenecks and fixes:

1. **In-memory rate limiting** → Replace with Upstash Redis (`@upstash/ratelimit`) — works across serverless instances
2. **Supabase free tier** → Upgrade to Pro ($25/mo) for connection pooling and higher throughput
3. **OG image generation** → Cache generated images in Vercel's CDN using `Cache-Control: public, max-age=86400`
4. **Cost engine** → Already stateless and pure — scales horizontally with no changes
5. **Report page** → Add ISR (Incremental Static Regeneration) with a 60-second revalidation window for popular reports
