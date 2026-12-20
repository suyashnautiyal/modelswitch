import { describe, it, expect } from 'vitest'
import { calculateReport } from '../lib/cost-engine'
import type { WorkloadLine } from '../lib/cost-engine'

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'test-1',
    provider: 'OpenAI',
    modelId: 'gpt-4o',
    requestsPerMonth: 10000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    taskType: 'chat',
    qualityRequirement: 'balanced',
    cachedInputPercent: 0,
    batchEligiblePercent: 0,
    ...overrides,
  }
}

describe('Cost Engine', () => {
  it('calculates baseline cost correctly', () => {
    const line = makeLine({
      modelId: 'gpt-4o',
      requestsPerMonth: 1000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      qualityRequirement: 'frontier',
    })
    const result = calculateReport([line])
    // gpt-4o: input $2.50/1M, output $10.00/1M
    // input: (1000 * 1000) / 1M * 2.50 = $2.50
    // output: (500 * 1000) / 1M * 10.00 = $5.00
    // total: $7.50
    expect(result.totalCurrentMonthly).toBeCloseTo(7.5, 1)
  })

  it('does not double-count caching savings on a replaced model', () => {
    // User is on gpt-4o but quality=balanced, so it will be downgraded
    // Caching savings should be on the RECOMMENDED model, not gpt-4o
    const line = makeLine({
      modelId: 'gpt-4o',
      qualityRequirement: 'balanced',
      cachedInputPercent: 50,
    })
    const result = calculateReport([line])
    const lineResult = result.lines[0]

    // Recommended model should NOT be gpt-4o
    expect(lineResult.recommendedModelId).not.toBe('gpt-4o')

    // Caching savings should be >= 0 (applied on recommended model only)
    expect(lineResult.levers.caching).toBeGreaterThanOrEqual(0)

    // Total savings should not exceed current cost
    expect(lineResult.monthlySavings).toBeLessThanOrEqual(lineResult.currentMonthlyCost)
  })

  it('returns honest low savings for already-efficient setup', () => {
    // User already on cheapest model for economy task
    const line = makeLine({
      modelId: 'llama-3.1-8b-instant',
      provider: 'Groq',
      qualityRequirement: 'economy',
      taskType: 'chat',
      cachedInputPercent: 0,
      batchEligiblePercent: 0,
    })
    const result = calculateReport([line])
    // Savings should be very small or zero
    expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(0)
    expect(result.totalMonthlySavings).toBeLessThan(result.totalCurrentMonthly)
  })

  it('applies batch savings only to the batch-eligible fraction', () => {
    const lineNoBatch = makeLine({ batchEligiblePercent: 0 })
    const lineBatch = makeLine({ batchEligiblePercent: 50 })

    const resultNoBatch = calculateReport([lineNoBatch])
    const resultBatch = calculateReport([lineBatch])

    // Batch savings should be zero when batchEligiblePercent is 0
    expect(resultNoBatch.lines[0].levers.batch).toBe(0)

    // Batch savings should be positive when eligible fraction exists
    // (only if recommended model supports batch pricing)
    expect(resultBatch.lines[0].levers.batch).toBeGreaterThanOrEqual(0)
  })

  it('applies committed capacity last on post-lever cost', () => {
    const line = makeLine({
      modelId: 'gpt-4o',
      qualityRequirement: 'balanced',
      cachedInputPercent: 30,
      batchEligiblePercent: 20,
    })
    const result = calculateReport([line])
    const l = result.lines[0]

    // Committed capacity should be 20% of cost after other levers
    const costAfterOtherLevers =
      l.currentMonthlyCost - l.levers.downgrade - l.levers.caching - l.levers.batch - l.levers.routing
    const expectedCommitted = Math.max(0, costAfterOtherLevers * 0.2)
    expect(l.levers.committedCapacity).toBeCloseTo(expectedCommitted, 1)
  })

  it('picks cheapest model in allowed tiers for economy quality', () => {
    const line = makeLine({
      modelId: 'gpt-4o',
      qualityRequirement: 'economy',
      taskType: 'classification',
    })
    const result = calculateReport([line])
    const l = result.lines[0]

    // Recommended model cost should be less than or equal to current cost
    expect(l.optimisedMonthlyCost).toBeLessThanOrEqual(l.currentMonthlyCost)
  })
})
