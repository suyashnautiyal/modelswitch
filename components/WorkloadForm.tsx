'use client'

import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { MODELS } from '@/lib/pricing'
import type { WorkloadLine } from '@/lib/cost-engine'
import { useRouter } from 'next/navigation'

const TASK_TYPES = [
  { value: 'chat', label: 'Chat / Conversational' },
  { value: 'classification', label: 'Classification / Extraction' },
  { value: 'summarisation', label: 'Summarisation' },
  { value: 'code', label: 'Code Generation' },
  { value: 'rag', label: 'RAG / Q&A' },
  { value: 'agentic', label: 'Agentic / Multi-step' },
]

const QUALITY_OPTIONS = [
  { value: 'frontier', label: 'Must stay frontier' },
  { value: 'balanced', label: 'Good enough is fine' },
  { value: 'economy', label: 'Cheapest that works' },
]

const PROVIDERS = [...new Set(MODELS.map((m) => m.provider))]

function emptyLine(): WorkloadLine {
  return {
    id: typeof window !== 'undefined' ? uuidv4() : Math.random().toString(36).slice(2),
    provider: 'OpenAI',
    modelId: 'gpt-4o',
    requestsPerMonth: 10000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    taskType: 'chat',
    qualityRequirement: 'balanced',
    cachedInputPercent: 0,
    batchEligiblePercent: 0,
  }
}

export default function WorkloadForm() {
  const router = useRouter()
  const [lines, setLines] = useState<WorkloadLine[]>([])
  const [intakeText, setIntakeText] = useState('')
  const [parsing, setParsing] = useState(false)
  const [parseError, setParseError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Persist form state across reloads
  useEffect(() => {
    const saved = localStorage.getItem('modelswitch_workload')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setLines(parsed.length ? parsed : [emptyLine()])
      } catch {
        setLines([emptyLine()])
      }
    } else {
      setLines([emptyLine()])
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('modelswitch_workload', JSON.stringify(lines))
  }, [lines])

  function updateLine(id: string, updates: Partial<WorkloadLine>) {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l
        const updated = { ...l, ...updates }
        // Reset model when provider changes
        if (updates.provider) {
          const firstModel = MODELS.find((m) => m.provider === updates.provider)
          updated.modelId = firstModel?.id ?? updated.modelId
        }
        return updated
      })
    )
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()])
  }

  function removeLine(id: string) {
    setLines((prev) => prev.filter((l) => l.id !== id))
  }

  async function handleParse() {
    if (!intakeText.trim()) return
    setParsing(true)
    setParseError('')
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: intakeText }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Parse failed')
      setLines(data.lines.map((l: WorkloadLine) => ({ ...l, id: uuidv4() })))
    } catch (err: unknown) {
      setParseError(
        err instanceof Error ? err.message : 'Could not parse your description. Please fill the form manually.'
      )
    } finally {
      setParsing(false)
    }
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      router.push(`/report/${data.reportId}`)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Plain-English Intake */}
      <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
        <h2 className="text-lg font-semibold mb-2 text-white">Describe your workload</h2>
        <p className="text-sm text-zinc-400 mb-4">
          Not sure about token counts? Describe your setup in plain English and we&apos;ll fill in the form for you.
        </p>
        <textarea
          className="w-full bg-zinc-800 text-white rounded-lg p-3 text-sm resize-none border border-zinc-700 focus:outline-none focus:border-zinc-500"
          rows={3}
          maxLength={2000}
          placeholder='e.g. "We run a support bot on GPT-4o, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."'
          value={intakeText}
          onChange={(e) => setIntakeText(e.target.value)}
        />
        {parseError && (
          <p className="text-red-400 text-sm mt-2">{parseError}</p>
        )}
        <button
          onClick={handleParse}
          disabled={parsing || !intakeText.trim()}
          className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
        >
          {parsing ? 'Parsing...' : 'Parse my workload'}
        </button>
      </div>

      {/* Workload Lines */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Your workload lines</h2>
        {lines.map((line, index) => (
          <WorkloadLineForm
            key={line.id}
            line={line}
            index={index}
            onChange={(updates) => updateLine(line.id, updates)}
            onRemove={() => removeLine(line.id)}
            canRemove={lines.length > 1}
          />
        ))}
        <button
          onClick={addLine}
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          + Add another workload line
        </button>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors text-lg"
      >
        {submitting ? 'Calculating...' : 'Calculate my savings →'}
      </button>
    </div>
  )
}

function WorkloadLineForm({
  line,
  index,
  onChange,
  onRemove,
  canRemove,
}: {
  line: WorkloadLine
  index: number
  onChange: (updates: Partial<WorkloadLine>) => void
  onRemove: () => void
  canRemove: boolean
}) {
  const modelsForProvider = MODELS.filter((m) => m.provider === line.provider)

  return (
    <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-medium text-white">Workload {index + 1}</h3>
        {canRemove && (
          <button onClick={onRemove} className="text-zinc-500 hover:text-red-400 text-sm transition-colors">
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Provider */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Provider</label>
          <select
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.provider}
            onChange={(e) => onChange({ provider: e.target.value })}
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Model</label>
          <select
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.modelId}
            onChange={(e) => onChange({ modelId: e.target.value })}
          >
            {modelsForProvider.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        {/* Requests per month */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Requests per month</label>
          <input
            type="number"
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.requestsPerMonth}
            min={1}
            onChange={(e) => onChange({ requestsPerMonth: Number(e.target.value) })}
          />
        </div>

        {/* Task type */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Task type</label>
          <select
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.taskType}
            onChange={(e) => onChange({ taskType: e.target.value as WorkloadLine['taskType'] })}
          >
            {TASK_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Avg input tokens */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Avg input tokens per request</label>
          <input
            type="number"
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.avgInputTokens}
            min={1}
            onChange={(e) => onChange({ avgInputTokens: Number(e.target.value) })}
          />
        </div>

        {/* Avg output tokens */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Avg output tokens per request</label>
          <input
            type="number"
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.avgOutputTokens}
            min={1}
            onChange={(e) => onChange({ avgOutputTokens: Number(e.target.value) })}
          />
        </div>

        {/* Quality requirement */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Quality requirement</label>
          <select
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.qualityRequirement}
            onChange={(e) => onChange({ qualityRequirement: e.target.value as WorkloadLine['qualityRequirement'] })}
          >
            {QUALITY_OPTIONS.map((q) => (
              <option key={q.value} value={q.value}>{q.label}</option>
            ))}
          </select>
        </div>

        {/* Cached input % */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Repeated prefix % <span className="text-zinc-500">(system prompt / shared context)</span>
          </label>
          <input
            type="number"
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.cachedInputPercent}
            min={0}
            max={100}
            onChange={(e) => onChange({ cachedInputPercent: Number(e.target.value) })}
          />
        </div>

        {/* Batch eligible % */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Batch eligible % <span className="text-zinc-500">(can wait up to 24h)</span>
          </label>
          <input
            type="number"
            className="w-full bg-zinc-800 text-white rounded-lg p-2 text-sm border border-zinc-700 focus:outline-none"
            value={line.batchEligiblePercent}
            min={0}
            max={100}
            onChange={(e) => onChange({ batchEligiblePercent: Number(e.target.value) })}
          />
        </div>
      </div>
    </div>
  )
}
