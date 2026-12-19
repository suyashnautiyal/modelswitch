import { NextRequest, NextResponse } from 'next/server'
import { calculateReport } from '@/lib/cost-engine'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  let body: { lines?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  if (!Array.isArray(body.lines) || body.lines.length === 0) {
    return NextResponse.json({ error: 'No workload lines provided' }, { status: 400 })
  }

  try {
    const result = calculateReport(body.lines as Parameters<typeof calculateReport>[0])

    const { data, error } = await supabaseAdmin
      .from('reports')
      .insert({ workload_input: body.lines, result })
      .select('id')
      .single()

    if (error) throw error

    return NextResponse.json({ reportId: data.id })
  } catch (err) {
    console.error('Calculate error:', err)
    return NextResponse.json({ error: 'Failed to calculate report' }, { status: 500 })
  }
}
