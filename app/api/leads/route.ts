import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  let body: { email?: string; company?: string; reportId?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const { email, company, reportId } = body
  if (!email || !reportId) {
    return NextResponse.json({ error: 'Email and reportId required' }, { status: 400 })
  }

  const { error } = await supabaseAdmin.from('leads').insert({
    email,
    company: company || null,
    report_id: reportId,
  })

  if (error) {
    console.error('Lead insert error:', error)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
