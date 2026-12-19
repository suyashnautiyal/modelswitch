import { supabaseAdmin } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import type { ReportResult } from '@/lib/cost-engine'
import ReportView from '@/components/ReportView'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabaseAdmin.from('reports').select('result').eq('id', id).single()
  if (!data) return { title: 'Report not found' }
  const result = data.result as ReportResult
  const savings = result.totalAnnualSavings.toFixed(0)
  return {
    title: `Save $${savings}/year on LLM APIs — ModelSwitch`,
    description: `This workload could save $${savings} per year by switching models and using caching and batch pricing.`,
    openGraph: {
      title: `Save $${savings}/year on LLM APIs`,
      description: `ModelSwitch found $${savings}/year in LLM API savings.`,
      images: [`/api/og/${id}`],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Save $${savings}/year on LLM APIs`,
      images: [`/api/og/${id}`],
    },
  }
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabaseAdmin.from('reports').select('*').eq('id', id).single()
  if (!data) notFound()

  return <ReportView result={data.result as ReportResult} reportId={id} />
}
