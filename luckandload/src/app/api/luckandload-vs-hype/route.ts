import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'
import { summarizeLvh, type LvhResult, type LvhWinner } from '@/lib/luckandloadVsHype'

export const dynamic = 'force-dynamic'

// The LuckAndLoad vs Hype score, read by the stream overlay (/overlay/luckandload-vs-hype) and
// the admin panel.
export async function GET() {
  const { data, error } = await createAdminClient()
    .from('luckandload_vs_hype_results')
    .select('id, winner, played_on')
    .order('played_on', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(500)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const results: LvhResult[] = (data ?? []).map(row => ({
    id: row.id as string,
    winner: row.winner as LvhWinner,
    playedOn: row.played_on as string,
  }))
  return NextResponse.json(summarizeLvh(results), { headers: { 'Cache-Control': 'no-store' } })
}
