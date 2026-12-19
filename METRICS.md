# Metrics

## North Star Metric

**Qualified leads generated per week** — defined as a user who generated a report showing >$500/month in savings AND submitted their email.

**Why this metric:** ModelSwitch is a lead-generation tool, not a daily-use product. Most users will use it once or twice a year (when they onboard a new model or receive a surprising bill). Daily active users is the wrong metric — it would optimize for stickiness that doesn't match how the product is actually used. A qualified lead is the moment ModelSwitch creates real value for Meterline: a pre-qualified prospect who has seen exactly how much they're wasting.

## Three Input Metrics That Drive It

**1. Report completion rate** (visitors who generate a report / total visitors)
- Target: 25%+
- Why it matters: If people bounce before submitting, the form is too complex or the value proposition isn't clear enough on the landing page. This catches UX problems early.

**2. Email capture rate** (emails submitted / reports generated)
- Target: 20%+
- Why it matters: A report without an email is a lost lead. If this drops, it means users don't trust us with their email or don't see value in saving the report. Fixing this is usually copy or timing (when we ask).

**3. High-savings report rate** (reports with >$500/month savings / total reports)
- Target: 40%+
- Why it matters: If most users are already efficient, we're attracting the wrong audience. This metric tells us whether our distribution channels are reaching teams with real LLM spend, not hobbyists with $10/month bills.

## What to Instrument First

1. Report generation event (with savings amount bucket: <$50, $50–$500, $500–$2k, $2k+)
2. Email capture event (with report savings amount)
3. Meterline CTA click (shown only for >$1k/month savings)
4. OG image fetch (proxy for how often reports are shared)
5. Intake parser usage vs. manual form usage (tells us if the AI feature is working)

Simple implementation: a `events` table in Supabase with `event_name`, `report_id`, `metadata`, `created_at`. No third-party analytics needed at this stage.

## What Number Would Make Me Change Direction

If the **high-savings report rate drops below 20%**, it means ModelSwitch is being used mostly by developers with tiny budgets — not the target customer. The response would be to change distribution: stop posting in general developer communities and focus exclusively on channels where CTOs and platform engineers at funded startups spend time (e.g., Lenny's Newsletter, enterprise Slack communities, outbound to companies with AI job postings).

If **email capture rate drops below 10%**, it means users don't trust us or don't see value in saving the report. The response would be to A/B test the ask — try asking for email before showing results (higher friction, higher intent) vs. after (current approach).
