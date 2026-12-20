import { describe, it, expect } from 'vitest'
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

describe('Intake LLM Output Validation', () => {
  it('accepts a valid structured response from the LLM', () => {
    const validOutput = {
      lines: [
        {
          provider: 'OpenAI',
          modelId: 'gpt-4o',
          requestsPerMonth: 40000,
          avgInputTokens: 800,
          avgOutputTokens: 300,
          taskType: 'chat',
          qualityRequirement: 'balanced',
          cachedInputPercent: 70,
          batchEligiblePercent: 0,
        },
      ],
    }
    expect(() => ResponseSchema.parse(validOutput)).not.toThrow()
  })

  it('rejects LLM output missing required fields', () => {
    const invalidOutput = {
      lines: [
        {
          provider: 'OpenAI',
          // modelId missing
          requestsPerMonth: 40000,
          avgInputTokens: 800,
          avgOutputTokens: 300,
          taskType: 'chat',
          qualityRequirement: 'balanced',
          cachedInputPercent: 70,
          batchEligiblePercent: 0,
        },
      ],
    }
    expect(() => ResponseSchema.parse(invalidOutput)).toThrow()
  })

  it('rejects invalid taskType values', () => {
    const invalidOutput = {
      lines: [
        {
          provider: 'OpenAI',
          modelId: 'gpt-4o',
          requestsPerMonth: 10000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: 'unknown-task',
          qualityRequirement: 'balanced',
          cachedInputPercent: 0,
          batchEligiblePercent: 0,
        },
      ],
    }
    expect(() => ResponseSchema.parse(invalidOutput)).toThrow()
  })
})
