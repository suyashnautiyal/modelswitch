# Model Tiers by Task Type

Models are grouped into three quality tiers per task type:
- **Frontier** — highest quality, use when accuracy is non-negotiable
- **Balanced** — strong quality at meaningfully lower cost
- **Economy** — fast and cheap, suitable for simple/structured tasks

Sources: LMSYS Chatbot Arena, HumanEval, MMLU, provider documentation.

---

## 1. Chat / Conversational

| Tier | Models | Source |
|------|--------|--------|
| Frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro | LMSYS Chatbot Arena — https://chat.lmsys.org |
| Balanced | gpt-4o-mini, mistral-large-latest, llama-3.1-70b-versatile | LMSYS Chatbot Arena — https://chat.lmsys.org |
| Economy | gpt-3.5-turbo, claude-3-haiku-20240307, llama-3.1-8b-instant | LMSYS Chatbot Arena — https://chat.lmsys.org |

**Judgment note:** GPT-4o-mini placed Balanced (not Economy) for chat because it scores close to GPT-4o on conversational tasks per OpenAI evals.

---

## 2. Classification / Extraction

| Tier | Models | Source |
|------|--------|--------|
| Frontier | gpt-4o, claude-3-5-sonnet-20241022 | MMLU benchmark — https://paperswithcode.com/sota/multi-task-language-understanding-on-mmlu |
| Balanced | gpt-4o-mini, gemini-1.5-flash, mistral-small-latest | MMLU benchmark |
| Economy | claude-3-haiku-20240307, llama-3.1-8b-instant, deepseek-chat, open-mistral-7b | MMLU benchmark |

**Judgment note:** Classification and extraction are structured tasks. Economy models perform well here because the output format is constrained — the model doesn't need to reason deeply, just follow instructions.

---

## 3. Summarisation

| Tier | Models | Source |
|------|--------|--------|
| Frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro | LMSYS Chatbot Arena |
| Balanced | gpt-4o-mini, mistral-large-latest, gemini-1.5-flash | LMSYS Chatbot Arena |
| Economy | claude-3-haiku-20240307, llama-3.1-70b-versatile, deepseek-chat | LMSYS Chatbot Arena |

**Judgment note:** Llama-3.1-70b placed Economy for summarisation (not Balanced) because at high volumes the cost difference matters and quality is acceptable for internal/non-customer-facing summaries.

---

## 4. Code Generation

| Tier | Models | Source |
|------|--------|--------|
| Frontier | gpt-4o, claude-3-5-sonnet-20241022, deepseek-reasoner | HumanEval — https://paperswithcode.com/sota/code-generation-on-humaneval |
| Balanced | gpt-4o-mini, mistral-large-latest, llama-3.1-70b-versatile | HumanEval |
| Economy | deepseek-chat, gemini-1.5-flash, open-mistral-7b | HumanEval |

**Judgment note:** DeepSeek-R1 placed Frontier for code — it scores above GPT-4o on HumanEval per DeepSeek's published benchmarks (https://github.com/deepseek-ai/DeepSeek-R1). DeepSeek-V3 placed Economy because it's optimised for cost, not code accuracy.

---

## 5. RAG / Q&A

| Tier | Models | Source |
|------|--------|--------|
| Frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro | MMLU + provider RAG benchmarks |
| Balanced | gpt-4o-mini, gemini-1.5-flash, mistral-large-latest | MMLU |
| Economy | claude-3-haiku-20240307, llama-3.1-8b-instant, open-mistral-7b | MMLU |

**Judgment note:** RAG quality depends heavily on retrieval quality, not just model quality. Economy models are viable when the retrieved context is high quality and the question is factual.

---

## 6. Agentic / Multi-step

| Tier | Models | Source |
|------|--------|--------|
| Frontier | gpt-4o, claude-3-5-sonnet-20241022 | Function calling benchmarks — https://gorilla.cs.berkeley.edu/leaderboard.html |
| Balanced | gemini-1.5-pro, mistral-large-latest, llama-3.1-70b-versatile | Gorilla leaderboard |
| Economy | gpt-4o-mini, gemini-1.5-flash | Gorilla leaderboard |

**Judgment note:** Economy tier for agentic tasks is intentionally small. Multi-step tasks require reliable tool use and instruction following — small models fail unpredictably on complex agent loops. Only gpt-4o-mini and gemini-1.5-flash have demonstrated sufficient tool-calling reliability for simple agent tasks.

---

## Tier Summary Table

| Model | Chat | Classification | Summarisation | Code | RAG | Agentic |
|-------|------|---------------|--------------|------|-----|---------|
| gpt-4o | F | F | F | F | F | F |
| claude-3-5-sonnet | F | F | F | F | F | F |
| gemini-1.5-pro | F | B | F | B | F | B |
| gpt-4o-mini | B | B | B | B | B | E |
| mistral-large | B | B | B | B | B | B |
| llama-3.1-70b | B | B | E | B | B | B |
| deepseek-reasoner | — | — | — | F | — | — |
| gemini-1.5-flash | B | B | B | E | B | E |
| claude-3-haiku | E | E | E | — | E | — |
| gpt-3.5-turbo | E | E | — | — | — | — |
| deepseek-chat | — | E | E | E | — | — |
| llama-3.1-8b | E | E | — | — | E | — |
| open-mistral-7b | — | E | — | E | E | — |

F = Frontier, B = Balanced, E = Economy, — = not recommended for this task type
