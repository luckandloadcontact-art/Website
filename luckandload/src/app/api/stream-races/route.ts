import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'
import { EMPTY_STREAM_RACES, STREAM_RACES_ID, type StreamRacesResponse, type StreamRacesState } from '@/lib/streamRaces'

export const dynamic = 'force-dynamic'

// The current round, read by the stream overlay (/overlay/stream-races) and the admin panel.
// serverNow lets both correct for a PC clock that is a little off.
export async function GET() {
  const { data, error } = await createAdminClient()
    .from('overlay_state')
    .select('data')
    .eq('id', STREAM_RACES_ID)
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const state: StreamRacesState = { ...EMPTY_STREAM_RACES, ...((data?.data as Partial<StreamRacesState>) ?? {}) }
  const body: StreamRacesResponse = { ...state, serverNow: new Date().toISOString() }
  return NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } })
}
