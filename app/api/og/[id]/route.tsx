import { ImageResponse } from 'next/og'
import { supabaseAdmin } from '@/lib/supabase'
import type { ReportResult } from '@/lib/cost-engine'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabaseAdmin.from('reports').select('result').eq('id', id).single()

  const result = data?.result as ReportResult | undefined
  const annual = result ? `$${Math.round(result.totalAnnualSavings).toLocaleString()}` : '$0'
  const monthly = result ? `$${Math.round(result.totalMonthlySavings).toLocaleString()}/mo` : ''

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          background: '#09090b',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          gap: '0px',
        }}
      >
        <div style={{ display: 'flex', color: '#a1a1aa', fontSize: '28px', marginBottom: '16px' }}>
          ModelSwitch
        </div>
        <div style={{ display: 'flex', color: '#ffffff', fontSize: '72px', fontWeight: 'bold', marginBottom: '8px' }}>
          Save {annual}/year
        </div>
        <div style={{ display: 'flex', color: '#6366f1', fontSize: '36px', marginBottom: '40px' }}>
          on LLM API costs
        </div>
        <div style={{ display: 'flex', color: '#71717a', fontSize: '28px' }}>
          {monthly ? `That's ${monthly} back in your budget` : 'Free LLM cost optimizer'}
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: '48px',
            color: '#a1a1aa',
            fontSize: '22px',
            border: '1px solid #27272a',
            padding: '12px 24px',
            borderRadius: '8px',
          }}
        >
          modelswitch.vercel.app — Free, instant, no login required
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
