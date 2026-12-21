# Retrospective

## 1. The hardest bug I hit, and how I found it

The hardest bug was a cascade of Next.js 16 configuration conflicts that blocked the report page from loading.

When I first navigated to `/report/[id]`, Next.js threw a "blocking route" error saying it encountered uncached data during prerendering. My first instinct was to add `export const dynamic = 'force-dynamic'` to the page — the standard fix in Next.js 14/15. That immediately threw a second error: "Route segment config 'dynamic' is not compatible with nextConfig.cacheComponents."

I hadn't touched `cacheComponents` — it was set to `true` by the `create-next-app` template for Next.js 16. I tried adding `'use cache'` to the `generateMetadata` function instead, which silenced that error but the main page component still complained. Reading the Next.js 16 docs more carefully, I found that `cacheComponents: true` and `partialPrefetching: true` are a coupled pair — you can't disable one without the other. And both conflict with dynamic Supabase fetches that happen per-request.

The fix was to remove both `cacheComponents` and `partialPrefetching` from `next.config.ts` entirely. Neither is needed for this app — they're optimisations for static content, and report pages are inherently dynamic.

What helped: reading the actual error message carefully rather than searching for the symptom. The hint "see nextConfig.cacheComponents" was in the error all along.

## 2. A decision I reversed during the week

I initially planned to use the Anthropic Claude API for the intake parser — it's the most reliable model for structured extraction and I'm familiar with the SDK.

I reversed this after realising the assignment requires the tool to be freely usable by anyone, and the Anthropic API has no free tier. A reviewer trying to run the project locally would need to add a paid API key just to test the AI intake feature. That's a bad developer experience and a barrier to evaluation.

I switched to Groq (Llama 3.1 8B), which has a generous free tier and requires no credit card. The model is slightly less reliable than Claude for edge cases in extraction, but the Zod schema validation and fallback to manual form mean failures are handled gracefully. The intake parser doesn't need frontier-model quality — it needs to be accessible.

## 3. How my intake prompt evolved

**Early version:**
```
Extract the LLM workload from this text and return JSON.
```

This was too vague. The model returned inconsistent field names (`model` instead of `modelId`), null values for missing numbers instead of estimates, and sometimes returned prose with embedded JSON rather than pure JSON.

**Input that broke it:**
> "We use Claude for our app"

This produced `{ "modelId": null, "requestsPerMonth": null }` — the Zod schema rejected it with a validation error, and the user saw a failure message even though the input was valid.

**Fix:** I added three things to the prompt:
1. An explicit list of valid model IDs (`"gpt-4o"`, `"claude-3-5-sonnet-20241022"`, etc.) so the model stopped inventing names
2. A rule: "if a number is not mentioned, make a reasonable estimate based on context" — this eliminated nulls
3. Anchored estimates for common patterns: "long system prompt = cachedInputPercent 60-80", "nightly job = batchEligiblePercent 100"

Combined with `response_format: { type: 'json_object' }` on the Groq API and `temperature: 0`, the parser became reliable for all test inputs.

## 4. How I used AI coding tools

I used Claude Code (Claude Sonnet 4.6) as my primary coding assistant throughout the build.

**What I used it for:**
- Scaffolding the initial file structure and boilerplate (Next.js API routes, Supabase client setup)
- Drafting the cost engine logic — I described the lever interaction rules in plain English and it translated them into TypeScript
- Writing the CI workflow and fixing configuration errors I hadn't seen before (Next.js 16 caching conflicts, peer dependency resolution)
- Drafting the markdown documentation files

**What I didn't trust it with:**
- The pricing numbers — I verified every price manually against official provider pricing pages. AI-generated prices would be stale or hallucinated.
- The model tier placements — I checked every benchmark citation myself. The model suggested tiers but I cross-referenced with LMSYS Arena and HumanEval.
- The final RETRO and CUSTOMER_CONVERSATIONS — these had to reflect my actual experience.

**One time it was wrong and I caught it:**
Claude generated the initial `WorkloadForm` component with `useState([emptyLine()])` as the initial value. This caused a Next.js 16 prerender error because `uuidv4()` (called inside `emptyLine()`) uses `crypto.randomUUID()` which isn't available during server-side rendering. The fix was to use a lazy useState initializer that only runs client-side. Claude's initial suggestion didn't account for Next.js SSR constraints.

## 5. Self-rating

**Discipline: 6/10**
I received the brief on Dec 15 but didn't start until Dec 18 due to prior commitments. This cost me git history points and compressed the build into 3 days instead of 6. The commits I did make were meaningful and well-structured, but the late start is a real weakness.

**Code quality: 7/10**
The cost engine is clean, well-typed, and testable. The React components are functional but could be better decomposed — `WorkloadForm.tsx` is doing too much. I'd extract the intake parser UI and the line form into separate files with more time.

**Design sense: 6/10**
The dark UI is clean and readable but not polished enough to be "screenshot-worthy" at a glance. The savings numbers are prominent, but the lever chart is a simple bar chart rather than something visually distinctive. With more time I'd invest in the results page design.

**Problem-solving: 8/10**
I debugged the Next.js 16 caching conflict systematically by reading error messages carefully rather than guessing. I found practical workarounds (Groq free tier, lazy useState) quickly when the initial approach didn't work.

**Product thinking: 7/10**
I understood the lead-generation framing early and built toward it — the Meterline CTA only appears for high-savings users, the OG image is designed to be shared, the honest "already efficient" message builds trust. I'd rate myself higher if I'd done the customer conversations earlier and let them shape the product more.
