# Unit Economics

## What a Converted Customer Is Worth to Meterline

**Assumptions:**
- Meterline sells committed-use API capacity at 20% off list price
- Meterline's margin on resold capacity: 8–12% (buying in bulk from providers)
- Average contract size: $3,000/month ($36,000 ACV) — a startup spending $5,000/month on LLMs, committing $3,000 to Meterline
- Average contract length: 12 months
- Gross margin per customer: 10% of $36,000 = **$3,600 gross profit per customer per year**

For enterprise customers (spending $20k+/month), ACV is $150,000–$240,000 and margin is similar percentage, making each enterprise customer worth **$15,000–$24,000 gross profit/year**.

## Customer Acquisition Cost by Channel

| Channel | Estimated CAC | Reasoning |
|---------|--------------|-----------|
| Hacker News / organic | $0–$50 | Time cost only. HN drives high-intent engineering leads. |
| ModelSwitch tool (this product) | $20–$80 | Server costs + email tool cost amortized over conversions |
| X/Twitter content | $0–$30 | Time cost. Viral OG images reduce paid distribution need |
| Newsletter sponsorship | $500–$2,000 | TLDR AI CPM ~$50, need ~10–40 signups per send |
| Outbound sales (enterprise) | $2,000–$5,000 | SDR time + tooling for enterprise deals |

**ModelSwitch is the lowest-CAC channel by far.** A free tool that pre-qualifies leads (we know their exact spend and savings potential before they ever talk to sales) is worth building even if it converts at 1%.

## Conversion Rates Needed for Profitability

Funnel: Visitor → Report generated → Email captured → Call booked → Paying customer

| Stage | Rate needed | Reasoning |
|-------|------------|-----------|
| Visitor → Report | 25% | High-intent traffic from HN/X |
| Report → Email | 20% | Email shown after value delivered |
| Email → Call booked | 5% | Only high-savings users get Meterline CTA |
| Call → Paying customer | 30% | Pre-qualified: we know their spend |

**Overall: 1 in 133 visitors becomes a customer.**

At $20 CAC per report and 133 visitors per customer: **$2,660 CAC** for a $3,600 gross profit customer. That's a **1.35x payback** — profitable, but tight for SMB. For enterprise customers ($15,000+ gross profit), the same funnel gives **5.6x payback** — strong.

**Conclusion:** The tool pays for itself on enterprise leads alone. SMB conversions are a bonus.

## Path to $1M ARR in 18 Months

$1M ARR = ~28 customers at $36,000 ACV (SMB mix) or ~7 enterprise customers at $150,000 ACV, or a blend.

**What would have to be true:**

1. **Month 1–3:** Launch ModelSwitch, generate 2,000+ reports, capture 400+ emails. Close 3 customers from inbound (early adopters, easy sell).

2. **Month 4–6:** HN post drives 5,000 visitors. 1,000 reports, 200 emails, 10 calls, 3 more customers. Add outbound for enterprise — target companies with >$10k/month LLM spend visible from job postings.

3. **Month 7–12:** 500 reports/month steady state. Hiring 1 SDR focused on enterprise. 2 enterprise deals ($150k ACV each) = $300k ARR added. SMB churn ~15%/year.

4. **Month 13–18:** Price-change alert feature re-engages dormant leads. Newsletter distribution deals. 7 enterprise + 15 SMB customers = **$1.05M ARR**.

**The math:**
- 7 enterprise × $150,000 = $1,050,000
- 15 SMB × $36,000 = $540,000
- Total at full mix: $1,590,000 ARR (exceeds target)

**Key assumption:** Enterprise deals are closeable because ModelSwitch pre-qualifies them — sales walks in knowing the prospect spends $20k/month on LLMs and could save $4k/month. That's a 5-minute pitch.

**What breaks this:** If LLM prices drop 80% (possible in 18 months), savings figures shrink and the pitch weakens. Meterline needs a "routing intelligence" value prop that works even at low prices.
