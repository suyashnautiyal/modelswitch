import { MODELS, MODEL_MAP, type TaskType, type QualityRequirement, type ModelTier } from './pricing'

export interface WorkloadLine {
  id: string
  provider: string
  modelId: string
  requestsPerMonth: number
  avgInputTokens: number
  avgOutputTokens: number
  taskType: TaskType
  qualityRequirement: QualityRequirement
  cachedInputPercent: number
  batchEligiblePercent: number
}

export interface LeverSavings {
  downgrade: number
  caching: number
  batch: number
  routing: number
  committedCapacity: number
}

export interface LineResult {
  line: WorkloadLine
  currentMonthlyCost: number
  optimisedMonthlyCost: number
  monthlySavings: number
  recommendedModelId: string
  recommendedModelName: string
  reason: string
  levers: LeverSavings
  topAlternatives: Alternative[]
}

export interface Alternative {
  modelId: string
  modelName: string
  provider: string
  monthlyCost: number
  tier: ModelTier
  tradeoff: string
}

export interface ReportResult {
  lines: LineResult[]
  totalCurrentMonthly: number
  totalOptimisedMonthly: number
  totalMonthlySavings: number
  totalAnnualSavings: number
  aggregatedLevers: LeverSavings
}

const TIER_ORDER: ModelTier[] = ['frontier', 'balanced', 'economy']

function qualityToTiers(q: QualityRequirement): ModelTier[] {
  if (q === 'frontier') return ['frontier']
  if (q === 'balanced') return ['frontier', 'balanced']
  return ['frontier', 'balanced', 'economy']
}

function calculateBaseCost(
  model: { inputPricePer1M: number; outputPricePer1M: number },
  inputTokens: number,
  outputTokens: number,
  requests: number
): number {
  const totalInput = (inputTokens * requests) / 1_000_000
  const totalOutput = (outputTokens * requests) / 1_000_000
  return totalInput * model.inputPricePer1M + totalOutput * model.outputPricePer1M
}

export function calculateReport(lines: WorkloadLine[]): ReportResult {
  const lineResults = lines.map(calculateLine)

  const totalCurrentMonthly = lineResults.reduce((s, l) => s + l.currentMonthlyCost, 0)
  const totalOptimisedMonthly = lineResults.reduce((s, l) => s + l.optimisedMonthlyCost, 0)
  const totalMonthlySavings = totalCurrentMonthly - totalOptimisedMonthly
  const totalAnnualSavings = totalMonthlySavings * 12

  const aggregatedLevers: LeverSavings = {
    downgrade: lineResults.reduce((s, l) => s + l.levers.downgrade, 0),
    caching: lineResults.reduce((s, l) => s + l.levers.caching, 0),
    batch: lineResults.reduce((s, l) => s + l.levers.batch, 0),
    routing: lineResults.reduce((s, l) => s + l.levers.routing, 0),
    committedCapacity: lineResults.reduce((s, l) => s + l.levers.committedCapacity, 0),
  }

  return {
    lines: lineResults,
    totalCurrentMonthly,
    totalOptimisedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    aggregatedLevers,
  }
}

function calculateLine(line: WorkloadLine): LineResult {
  const currentModel = MODEL_MAP[line.modelId]
  if (!currentModel) throw new Error(`Unknown model: ${line.modelId}`)

  // Step 1: Baseline current cost
  const currentMonthlyCost = calculateBaseCost(
    currentModel,
    line.avgInputTokens,
    line.avgOutputTokens,
    line.requestsPerMonth
  )

  // Step 2: Find recommended model (cheapest in allowed tiers for this task)
  const allowedTiers = qualityToTiers(line.qualityRequirement)
  const eligibleModels = MODELS.filter((m) => {
    const tier = m.tiers[line.taskType]
    return tier && allowedTiers.includes(tier)
  })

  // Sort by total cost ascending
  const sortedByPrice = eligibleModels
    .map((m) => ({
      model: m,
      cost: calculateBaseCost(m, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth),
    }))
    .sort((a, b) => a.cost - b.cost)

  const recommended = sortedByPrice[0]
  const recommendedModel = recommended.model

  // Levers are applied on the RECOMMENDED model, not the current one
  // (caching savings on a model you're replacing aren't real)

  // Lever 1: Downgrade savings (current → recommended base cost)
  const baseCostOnRecommended = recommended.cost
  const downgrade = currentMonthlyCost - baseCostOnRecommended

  // Lever 2: Caching savings on recommended model
  let cachingSavings = 0
  if (recommendedModel.cacheReadPricePer1M && line.cachedInputPercent > 0) {
    const cachedTokensPerRequest = line.avgInputTokens * (line.cachedInputPercent / 100)
    const uncachedTokensPerRequest = line.avgInputTokens - cachedTokensPerRequest

    const costWithoutCache = calculateBaseCost(
      recommendedModel,
      line.avgInputTokens,
      line.avgOutputTokens,
      line.requestsPerMonth
    )

    const costWithCache =
      (uncachedTokensPerRequest * line.requestsPerMonth * recommendedModel.inputPricePer1M) / 1_000_000 +
      (cachedTokensPerRequest * line.requestsPerMonth * recommendedModel.cacheReadPricePer1M) / 1_000_000 +
      (line.avgOutputTokens * line.requestsPerMonth * recommendedModel.outputPricePer1M) / 1_000_000

    cachingSavings = Math.max(0, costWithoutCache - costWithCache)
  }

  // Lever 3: Batch savings on eligible portion (after caching is already applied)
  let batchSavings = 0
  if (recommendedModel.batchDiscount && line.batchEligiblePercent > 0) {
    const batchRequests = line.requestsPerMonth * (line.batchEligiblePercent / 100)
    const nonBatchRequests = line.requestsPerMonth - batchRequests

    const fullCost = calculateBaseCost(
      recommendedModel,
      line.avgInputTokens,
      line.avgOutputTokens,
      line.requestsPerMonth
    )

    const batchCost =
      calculateBaseCost(recommendedModel, line.avgInputTokens, line.avgOutputTokens, nonBatchRequests) +
      calculateBaseCost(recommendedModel, line.avgInputTokens, line.avgOutputTokens, batchRequests) *
        (1 - recommendedModel.batchDiscount)

    batchSavings = Math.max(0, fullCost - batchCost)
  }

  // Lever 4: Routing savings (60% easy requests → cheapest economy model, 40% stay on recommended)
  // Assumed 60/40 split: typical production workloads have ~60% routine/simple requests
  let routingSavings = 0
  const economyModels = MODELS.filter((m) => m.tiers[line.taskType] === 'economy').sort(
    (a, b) =>
      calculateBaseCost(a, line.avgInputTokens, line.avgOutputTokens, 1) -
      calculateBaseCost(b, line.avgInputTokens, line.avgOutputTokens, 1)
  )

  if (economyModels.length > 0 && recommendedModel.tiers[line.taskType] !== 'economy') {
    const easyModel = economyModels[0]
    const easyShare = 0.6
    const hardShare = 0.4

    const routedCost =
      calculateBaseCost(easyModel, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth * easyShare) +
      calculateBaseCost(recommendedModel, line.avgInputTokens, line.avgOutputTokens, line.requestsPerMonth * hardShare)

    routingSavings = Math.max(0, baseCostOnRecommended - routedCost)
  }

  // Lever 5: Committed capacity (20% off — applied last, on the final optimised cost)
  const costAfterLevers = baseCostOnRecommended - cachingSavings - batchSavings - routingSavings
  const committedCapacitySavings = Math.max(0, costAfterLevers * 0.20)

  const optimisedMonthlyCost = Math.max(0, costAfterLevers - committedCapacitySavings)
  const monthlySavings = currentMonthlyCost - optimisedMonthlyCost

  // Build reason
  const isSameModel = recommendedModel.id === currentModel.id
  const reason = isSameModel
    ? `Already on the best model for this task. Savings come from caching and batch pricing.`
    : `Switch to ${recommendedModel.name} (${recommendedModel.provider}) — same quality tier for ${line.taskType} at a lower price.`

  // Top 3 alternatives
  const topAlternatives: Alternative[] = sortedByPrice.slice(0, 3).map(({ model, cost }) => ({
    modelId: model.id,
    modelName: model.name,
    provider: model.provider,
    monthlyCost: cost,
    tier: model.tiers[line.taskType]!,
    tradeoff:
      model.id === currentModel.id
        ? 'Current model'
        : TIER_ORDER.indexOf(model.tiers[line.taskType]!) >
          TIER_ORDER.indexOf(currentModel.tiers[line.taskType] ?? 'frontier')
        ? 'Lower quality tier — test before switching'
        : 'Same or higher quality tier',
  }))

  return {
    line,
    currentMonthlyCost,
    optimisedMonthlyCost,
    monthlySavings,
    recommendedModelId: recommendedModel.id,
    recommendedModelName: `${recommendedModel.name} (${recommendedModel.provider})`,
    reason,
    levers: {
      downgrade: Math.max(0, downgrade),
      caching: cachingSavings,
      batch: batchSavings,
      routing: routingSavings,
      committedCapacity: committedCapacitySavings,
    },
    topAlternatives,
  }
}
