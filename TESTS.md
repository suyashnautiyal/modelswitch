# Tests

## How to Run

```bash
npm test
```

## Test Files

### `__tests__/cost-engine.test.ts`

| Test | What it covers |
|------|---------------|
| Baseline cost calculation | Verifies input × price + output × price = correct monthly cost |
| Levers don't double-count | Caching savings on a replaced model are not counted |
| Already-efficient setup | Returns honest zero/low savings, doesn't invent savings |
| Batch savings apply only to eligible fraction | 20% batch eligible → savings only on 20% of requests |
| Lever order is correct | Committed capacity applied last, on post-lever cost |
| Downgrade picks cheapest eligible model | For "economy" quality, picks the cheapest model in allowed tiers |

### `__tests__/intake-validation.test.ts`

| Test | What it covers |
|------|---------------|
| Valid LLM output passes schema | A correctly structured JSON object passes Zod validation |
| Invalid LLM output is rejected | Missing required fields (e.g. no modelId) causes Zod to throw |
