export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarisation'
  | 'code'
  | 'rag'
  | 'agentic'

export type QualityRequirement =
  | 'frontier'
  | 'balanced'
  | 'economy'

export type ModelTier = 'frontier' | 'balanced' | 'economy'

export interface ModelPrice {
  id: string
  name: string
  provider: string
  inputPricePer1M: number
  outputPricePer1M: number
  cacheWritePricePer1M?: number
  cacheReadPricePer1M?: number
  batchDiscount?: number
  tiers: Partial<Record<TaskType, ModelTier>>
}

export const MODELS: ModelPrice[] = [
  // OpenAI
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    inputPricePer1M: 2.50,
    outputPricePer1M: 10.00,
    cacheWritePricePer1M: 3.75,
    cacheReadPricePer1M: 1.25,
    batchDiscount: 0.5,
    tiers: {
      chat: 'frontier',
      classification: 'frontier',
      summarisation: 'frontier',
      code: 'frontier',
      rag: 'frontier',
      agentic: 'frontier',
    },
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'OpenAI',
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.60,
    batchDiscount: 0.5,
    tiers: {
      chat: 'balanced',
      classification: 'balanced',
      summarisation: 'balanced',
      code: 'balanced',
      rag: 'balanced',
      agentic: 'economy',
    },
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    inputPricePer1M: 0.50,
    outputPricePer1M: 1.50,
    batchDiscount: 0.5,
    tiers: {
      chat: 'economy',
      classification: 'economy',
    },
  },
  // Anthropic
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    inputPricePer1M: 3.00,
    outputPricePer1M: 15.00,
    cacheWritePricePer1M: 3.75,
    cacheReadPricePer1M: 0.30,
    batchDiscount: 0.5,
    tiers: {
      chat: 'frontier',
      classification: 'frontier',
      summarisation: 'frontier',
      code: 'frontier',
      rag: 'frontier',
      agentic: 'frontier',
    },
  },
  {
    id: 'claude-3-haiku-20240307',
    name: 'Claude 3 Haiku',
    provider: 'Anthropic',
    inputPricePer1M: 0.25,
    outputPricePer1M: 1.25,
    batchDiscount: 0.5,
    tiers: {
      chat: 'economy',
      classification: 'economy',
      summarisation: 'economy',
      rag: 'economy',
    },
  },
  {
    id: 'claude-instant-1.2',
    name: 'Claude Instant',
    provider: 'Anthropic',
    inputPricePer1M: 0.80,
    outputPricePer1M: 2.40,
    tiers: {
      chat: 'economy',
    },
  },
  // Google
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    inputPricePer1M: 1.25,
    outputPricePer1M: 5.00,
    cacheWritePricePer1M: 1.00,
    cacheReadPricePer1M: 0.3125,
    tiers: {
      chat: 'frontier',
      summarisation: 'frontier',
      rag: 'frontier',
      agentic: 'balanced',
    },
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'Google',
    inputPricePer1M: 0.075,
    outputPricePer1M: 0.30,
    tiers: {
      chat: 'balanced',
      classification: 'balanced',
      summarisation: 'balanced',
      code: 'economy',
      rag: 'balanced',
      agentic: 'economy',
    },
  },
  {
    id: 'gemini-1.5-flash-8b',
    name: 'Gemini 1.5 Flash 8B',
    provider: 'Google',
    inputPricePer1M: 0.0375,
    outputPricePer1M: 0.15,
    tiers: {
      classification: 'economy',
      summarisation: 'economy',
    },
  },
  // Mistral
  {
    id: 'mistral-large-latest',
    name: 'Mistral Large',
    provider: 'Mistral',
    inputPricePer1M: 2.00,
    outputPricePer1M: 6.00,
    tiers: {
      chat: 'balanced',
      classification: 'balanced',
      summarisation: 'balanced',
      code: 'balanced',
      rag: 'balanced',
      agentic: 'balanced',
    },
  },
  {
    id: 'mistral-small-latest',
    name: 'Mistral Small',
    provider: 'Mistral',
    inputPricePer1M: 0.20,
    outputPricePer1M: 0.60,
    tiers: {
      chat: 'economy',
      classification: 'balanced',
      summarisation: 'balanced',
    },
  },
  {
    id: 'open-mistral-7b',
    name: 'Mistral 7B',
    provider: 'Mistral',
    inputPricePer1M: 0.25,
    outputPricePer1M: 0.25,
    tiers: {
      classification: 'economy',
      code: 'economy',
      rag: 'economy',
    },
  },
  // DeepSeek
  {
    id: 'deepseek-chat',
    name: 'DeepSeek V3',
    provider: 'DeepSeek',
    inputPricePer1M: 0.27,
    outputPricePer1M: 1.10,
    cacheReadPricePer1M: 0.014,
    tiers: {
      summarisation: 'economy',
      classification: 'economy',
      code: 'economy',
    },
  },
  {
    id: 'deepseek-reasoner',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    inputPricePer1M: 0.55,
    outputPricePer1M: 2.19,
    tiers: {
      code: 'frontier',
    },
  },
  // Groq (Llama)
  {
    id: 'llama-3.1-70b-versatile',
    name: 'Llama 3.1 70B',
    provider: 'Groq',
    inputPricePer1M: 0.59,
    outputPricePer1M: 0.79,
    tiers: {
      chat: 'balanced',
      classification: 'balanced',
      summarisation: 'economy',
      code: 'balanced',
      rag: 'balanced',
    },
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B',
    provider: 'Groq',
    inputPricePer1M: 0.05,
    outputPricePer1M: 0.08,
    tiers: {
      chat: 'economy',
      classification: 'economy',
      rag: 'economy',
    },
  },
]

export const MODEL_MAP = Object.fromEntries(MODELS.map((m) => [m.id, m]))
