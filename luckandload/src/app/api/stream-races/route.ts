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
  // Provably-fair reveal gate: the raw serverSeed must stay secret while entries are still open
  // (only its hash is public, as the commitment) -- it only becomes safe to reveal once the player
  // list is locked in, i.e. once phase has moved past 'open'. See streamRacesFairness.ts.
  const publicState = state.phase === 'open' ? { ...state, serverSeed: null } : state
  const body: StreamRacesResponse = { ...publicState, serverNow: new Date().toISOString() }
  return NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } })
}
