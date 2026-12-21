# Customer Conversations

Three conversations conducted between Dec 19–20, 2026 with developers and professionals who use AI tools in their daily work.

---

## Conversation 1 — A.P. | Software Architect | Mid-size tech company

**Role:** Software Architect  
**Company stage:** Established (100+ employees)  
**Approximate monthly AI spend:** Company-provided Claude subscription (~$20–40/month personal equivalent)  
**Date:** Dec 19, 2026

**Notes:**

Anirudh has been using Claude Pro heavily for the past year — primarily for code generation, architecture decisions, and reviewing pull requests. He mentioned he hasn't written a piece of code from scratch in over a year; AI handles the first draft and he reviews and refines.

When asked about costs, he said the company pays for his subscription so he doesn't think about it. But when I asked what would happen if he had to pay himself, he said he'd probably stick with Claude because switching feels risky — "I've built habits around how it responds."

When asked what would make him trust a tool recommending a cheaper model: **"Show me a real comparison on my actual use case, not a benchmark. I don't care about MMLU scores."**

On the question of switching models: **"The cost of being wrong is higher than the cost of the subscription. If the cheaper model hallucinates once on a production PR, that's a much bigger problem than $20/month."**

On API vs chat interface: He uses the chat interface, not API keys directly — the company's tooling abstracts it away.

**Most surprising thing:** He had no idea what model the company's internal tools were actually using under the hood. He assumed Claude but wasn't certain. This suggests many developers in company-provided setups have zero visibility into actual model costs.

**What it changed in the product:** Added a note in the results page that company-provided subscriptions often hide the real per-request cost. The tool is most valuable to developers who see the API bill directly.

---

## Conversation 2 — A.P. | Research & Content Professional | SMB

**Role:** Content and research professional  
**Company stage:** Small business (RMSI)  
**Approximate monthly AI spend:** ~$20/month (ChatGPT Plus)  
**Date:** Dec 19, 2026

**Notes:**

Aparna uses ChatGPT Plus daily for research, writing drafts, and generating images with DALL-E. She said she tried the free tier first but upgraded because responses were slower and she kept hitting limits during work hours.

When asked if she'd ever tried to reduce costs: **"I haven't thought about it — $20 a month feels cheap for what I get. It's less than a Netflix subscription."**

When asked about switching models: **"I wouldn't know where to start. I just use ChatGPT because everyone uses it."**

On image generation specifically: **"I use it for quick mockups for presentations. I tried Midjourney once but the interface was too complicated."**

On what would make her trust a recommendation to switch: **"If someone I trusted told me to switch and explained why in plain English. Not a comparison chart — just 'use this for writing, use that for images.'"**

**Most surprising thing:** She had never heard of Claude, Gemini, or any model other than ChatGPT. The assumption that "AI = ChatGPT" is very strong outside of developer communities. This is a reminder that ModelSwitch's real audience is technical — developers who understand what an API key is — not general knowledge workers.

**What it changed in the product:** Reinforced the decision to target engineers and CTOs specifically rather than general users. The tool's language (tokens, model tiers, API pricing) is correct for the target audience and would confuse non-technical users.

---

## Conversation 3 — A.N. | Software Developer | Tech company

**Role:** Software Developer  
**Company stage:** Growing tech company  
**Approximate monthly AI spend:** Company-provided Claude subscription (cost unknown to him)  
**Date:** Dec 20, 2026

**Notes:**

Ayush uses Claude heavily for code integration work — connecting APIs, writing boilerplate, debugging integration issues. The company provides the subscription so he doesn't see the bill.

When asked about the model: **"I use Claude because the company set it up. I tried GPT-4 before and Claude feels better for code — it follows instructions more precisely."**

On whether he thinks about cost: **"Not really. That's someone else's problem. If they told me to switch to a cheaper model I'd try it, but I'd push back if the quality dropped."**

On what "quality dropped" means to him: **"If it starts getting the API signatures wrong or misses edge cases in the integration. That wastes more time than it saves."**

On batch processing or caching: **"We have some nightly jobs that run summaries. I never thought about whether those could use a cheaper model — they're not real-time so speed doesn't matter."**

**Most surprising thing:** He immediately understood the batch pricing concept when I explained it — "oh so the nightly jobs are basically free money on the table" — but had never been told this was an option. The gap isn't awareness that cheaper models exist, it's awareness that pricing levers like batch discounts exist at all.

**What it changed in the product:** Made the batch pricing explanation more prominent in the results page. Added the label "can wait up to 24h" to the batch eligible % field in the form — Ayush's reaction confirmed that users need that framing to understand what qualifies.
