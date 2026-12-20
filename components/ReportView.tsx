'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { ReportResult } from '@/lib/cost-engine'

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

export default function ReportView({ result, reportId }: { result: ReportResult; reportId: string }) {
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const isAlreadyEfficient = result.totalMonthlySavings < 50
  const isBigSavings = result.totalMonthlySavings >= 1000

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company, reportId }),
      })
      setSubmitted(true)
    } catch {
      alert('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/report/${reportId}`
    : `/report/${reportId}`

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="text-center mb-12">
          <Link href="/" className="text-zinc-500 hover:text-zinc-300 text-sm mb-6 inline-block">← Analyze another workload</Link>
          <h1 className="text-3xl font-bold text-white mb-2">Your Cost Analysis</h1>
        </div>

        {/* Headline numbers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 text-center">
            <p className="text-zinc-400 text-sm mb-1">Current monthly spend</p>
            <p className="text-3xl font-bold text-white">{fmt(result.totalCurrentMonthly)}</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 text-center">
            <p className="text-zinc-400 text-sm mb-1">Optimised monthly spend</p>
            <p className="text-3xl font-bold text-green-400">{fmt(result.totalOptimisedMonthly)}</p>
          </div>
          <div className="bg-indigo-900 rounded-xl p-6 border border-indigo-700 text-center">
            <p className="text-indigo-300 text-sm mb-1">Annual savings</p>
            <p className="text-3xl font-bold text-white">{fmt(result.totalAnnualSavings)}</p>
          </div>
        </div>

        {/* Honest message for already-efficient setups */}
        {isAlreadyEfficient && (
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 mb-8 text-center">
            <p className="text-zinc-300 font-medium">Your setup is already pretty efficient.</p>
            <p className="text-zinc-500 text-sm mt-1">We found less than $50/month in savings. Not worth switching for marginal gains.</p>
          </div>
        )}

        {/* Meterline CTA for big savings */}
        {isBigSavings && (
          <div className="bg-indigo-950 border border-indigo-700 rounded-xl p-6 mb-8">
            <h3 className="text-indigo-300 font-semibold mb-1">Capture even more with Meterline</h3>
            <p className="text-zinc-300 text-sm mb-3">
              Meterline sells committed-use API capacity at a discount and routes each request to the cheapest model that can handle it.
              Teams saving {fmt(result.totalMonthlySavings)}/month typically save 30–40% more with Meterline on top.
            </p>
            <a
              href="#lead-capture"
              className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors"
            >
              Book a free savings call →
            </a>
          </div>
        )}

        {/* Savings by lever chart */}
        <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-white">Savings breakdown by lever</h2>
          <div className="space-y-3">
            {Object.entries(result.aggregatedLevers).map(([lever, amount]) => {
              const total = result.totalMonthlySavings || 1
              const pct = Math.min(100, (amount / total) * 100)
              const labels: Record<string, string> = {
                downgrade: 'Model downgrade',
                caching: 'Prompt caching',
                batch: 'Batch pricing',
                routing: 'Request routing',
                committedCapacity: 'Committed capacity (Meterline)',
              }
              return (
                <div key={lever}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-zinc-300">{labels[lever]}</span>
                    <span className="text-zinc-400">{fmt(amount)}/mo</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Per-line breakdown */}
        <div className="space-y-4 mb-10">
          <h2 className="text-lg font-semibold text-white">Per-workload breakdown</h2>
          {result.lines.map((line, i) => (
            <div key={i} className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="text-zinc-400 text-xs uppercase tracking-wide">Workload {i + 1}</span>
                  <p className="text-white font-medium">{line.line.taskType} · {line.line.requestsPerMonth.toLocaleString()} req/mo</p>
                </div>
                <div className="text-right">
                  <p className="text-zinc-400 text-sm line-through">{fmt(line.currentMonthlyCost)}/mo</p>
                  <p className="text-green-400 font-semibold">{fmt(line.optimisedMonthlyCost)}/mo</p>
                </div>
              </div>
              <p className="text-zinc-400 text-sm mb-4">{line.reason}</p>

              {/* Top 3 alternatives */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {line.topAlternatives.map((alt) => (
                  <div key={alt.modelId} className="bg-zinc-800 rounded-lg p-3">
                    <p className="text-white text-sm font-medium">{alt.modelName}</p>
                    <p className="text-zinc-400 text-xs">{alt.provider} · {alt.tier}</p>
                    <p className="text-green-400 text-sm mt-1">{fmt(alt.monthlyCost)}/mo</p>
                    <p className="text-zinc-500 text-xs mt-1">{alt.tradeoff}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Share */}
        <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 mb-8">
          <h2 className="text-lg font-semibold text-white mb-2">Share this report</h2>
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              className="flex-1 bg-zinc-800 text-zinc-300 text-sm rounded-lg p-2 border border-zinc-700"
            />
            <button
              onClick={() => navigator.clipboard.writeText(shareUrl)}
              className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white text-sm rounded-lg transition-colors"
            >
              Copy
            </button>
          </div>
        </div>

        {/* Lead capture */}
        <div id="lead-capture" className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
          <h2 className="text-lg font-semibold text-white mb-1">Save your report</h2>
          <p className="text-zinc-400 text-sm mb-4">Get a link to this report in your inbox.</p>
          {submitted ? (
            <p className="text-green-400 font-medium">Done! Check your inbox for the report link.</p>
          ) : (
            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <input
                type="email"
                required
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-800 text-white rounded-lg p-3 text-sm border border-zinc-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Company name (optional)"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-zinc-800 text-white rounded-lg p-3 text-sm border border-zinc-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
              >
                {submitting ? 'Sending...' : 'Send me the report'}
              </button>
            </form>
          )}
        </div>

      </div>
    </main>
  )
}
