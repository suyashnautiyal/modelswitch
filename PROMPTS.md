# Prompts

## Intake Parser Prompt

Used in: `app/api/intake/route.ts`

### System Prompt

```
You are a JSON extractor. The user describes their LLM API workload in plain English.
Extract structured workload lines and return ONLY valid JSON matching this schema:

{
  "lines": [
    {
      "provider": "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq",
      "modelId": string (use exact model IDs like "gpt-4o", "claude-3-5-sonnet-20241022", "gemini-1.5-pro", "mistral-large-latest", "deepseek-chat", "llama-3.1-70b-versatile"),
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic",
      "qualityRequirement": "frontier" | "balanced" | "economy",
      "cachedInputPercent": number (0-100, estimate if system prompt mentioned),
      "batchEligiblePercent": number (0-100, estimate if nightly/batch job mentioned)
    }
  ]
}

Rules:
- If a number is not mentioned, make a reasonable estimate based on context
- A "long system prompt" means cachedInputPercent around 60-80
- A "nightly job" or "batch" means batchEligiblePercent around 100
- chat/support bots → taskType "chat"
- tagging/classification jobs → taskType "classification"
- Return ONLY the JSON object, no markdown, no explanation
```

### Output Schema (Zod)

```ts
const WorkloadLineSchema = z.object({
  provider: z.string(),
  modelId: z.string(),
  requestsPerMonth: z.number().positive(),
  avgInputTokens: z.number().positive(),
  avgOutputTokens: z.number().positive(),
  taskType: z.enum(['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic']),
  qualityRequirement: z.enum(['frontier', 'balanced', 'economy']),
  cachedInputPercent: z.number().min(0).max(100),
  batchEligiblePercent: z.number().min(0).max(100),
})

const ResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema),
})
```

### Why I wrote it this way

- **JSON-only output:** Asking for "ONLY the JSON object" with `response_format: { type: 'json_object' }` on Groq eliminates markdown wrapping and prose that would break JSON.parse().
- **Explicit model IDs:** Early versions returned model names like "GPT-4o" instead of "gpt-4o", which didn't match our MODEL_MAP. Adding exact IDs to the prompt fixed this.
- **Temperature 0:** Extraction tasks need deterministic output. Higher temperatures caused inconsistent field names.
- **Rules section:** Added after finding the model would guess wildly on missing numbers. Anchoring estimates ("long system prompt = 60-80%") improved consistency.

### What didn't work

**Early version (broken):**
```
Extract the LLM workload from this text and return JSON.
```
This produced inconsistent field names, missing fields, and sometimes returned prose with embedded JSON.

**Input that broke it:**
> "We use Claude for our app"

This produced `requestsPerMonth: null` and `avgInputTokens: null` — the schema rejected it. Fix: added the rule "if a number is not mentioned, make a reasonable estimate based on context," which caused the model to infer reasonable defaults instead of returning nulls.

**Another breaking input:**
> "GPT4 for everything, about 50k calls"

Returned `modelId: "GPT4"` instead of `"gpt-4o"`. Fix: added the explicit model ID list with correct IDs to the prompt.
