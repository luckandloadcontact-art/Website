import { NextResponse } from 'next/server'
import type { StreamRacesResponse } from '@/lib/streamRaces'
import { resolveLiveState, resolveStats } from '@/lib/streamRacesEngine'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs' // resolveLiveState needs node:crypto, not the Edge runtime

// The current round, read by the stream overlay (/overlay/stream-races), the admin panel, and the
// public /stream-races page. serverNow lets all three correct for a PC clock that is a little off.
// resolveLiveState also lazily finalizes a race once its "Start race" countdown has elapsed, and
// resolveStats lazily credits that race's result onto the cross-round leaderboard once it
// finishes -- this is the only place either of those happens, since this route is what everything
// else polls.
export async function GET() {
  const state = await resolveLiveState()
  const stats = await resolveStats(state, Date.now())
  // Provably-fair reveal gate: the raw serverSeed must stay secret while entries are still open
  // (only its hash is public, as the commitment) -- it only becomes safe to reveal once the player
  // list is locked in, i.e. once phase has moved past 'open'. See streamRacesFairness.ts.
  const publicState = state.phase === 'open' ? { ...state, serverSeed: null } : state
  const body: StreamRacesResponse = { ...publicState, stats, serverNow: new Date().toISOString() }
  return NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } })
}
