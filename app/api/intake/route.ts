import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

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

const SYSTEM_PROMPT = `You are a JSON extractor. The user describes their LLM API workload in plain English.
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
- Return ONLY the JSON object, no markdown, no explanation`

// Simple in-memory rate limit: 50 requests per IP per hour
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 3600_000 })
    return true
  }
  if (entry.count >= 50) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'

  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Try again in an hour.' }, { status: 429 })
  }

  let body: { text?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const text = body.text?.trim()
  if (!text) return NextResponse.json({ error: 'No text provided' }, { status: 400 })
  if (text.length > 2000) return NextResponse.json({ error: 'Input too long (max 2000 chars)' }, { status: 400 })

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'AI service not configured' }, { status: 500 })
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: text },
        ],
        temperature: 0,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Groq error:', response.status, errText)
      throw new Error('AI service error')
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('Empty response from AI')

    console.log('Groq raw content:', content)
    const parsed = JSON.parse(content)
    console.log('Parsed JSON:', JSON.stringify(parsed))
    const validated = ResponseSchema.parse(parsed)

    return NextResponse.json(validated)
  } catch (err) {
    console.error('Intake parse error:', err)
    return NextResponse.json(
      { error: 'Could not parse your description. Please fill the form manually.' },
      { status: 422 }
    )
  }
}
