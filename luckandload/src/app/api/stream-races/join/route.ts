import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'
import {
  EMPTY_BLACKLIST, EMPTY_STREAM_RACES, MAX_PLAYERS, STREAM_RACES_BLACKLIST_ID, STREAM_RACES_ID,
  USERNAME_PATTERN, matchesKeyword, type Blacklist, type Platform, type StreamRacesState,
} from '@/lib/streamRaces'

export const dynamic = 'force-dynamic'

// Called by Streamer.bot (not a browser) whenever a Kick or Twitch chat message comes in, while
// a round is open. Secret-header auth, same pattern as the cron routes -- this has no session to
// check, and Streamer.bot sends no Origin header, so the hype-click route's same-origin check
// doesn't apply here.
type JoinReason = 'not-open' | 'invalid-name' | 'blacklisted' | 'no-match' | 'duplicate' | 'full' | 'conflict'

function respond(joined: boolean, round: number, playerCount: number, reason?: JoinReason) {
  console.log('[stream-races/join]', { joined, round, playerCount, reason })
  return NextResponse.json({ joined, round, playerCount, ...(reason ? { reason } : {}) })
}

function parse(data: unknown): StreamRacesState {
  return { ...EMPTY_STREAM_RACES, ...((data as Partial<StreamRacesState>) ?? {}) }
}

function parseBlacklist(data: unknown): Blacklist {
  return { ...EMPTY_BLACKLIST, ...((data as Partial<Blacklist>) ?? {}) }
}

// Streamer.bot forwards every chat message, not just ones containing the keyword, so on a busy
// chat this endpoint can get called a lot more often than there are actual joins. Most of those
// calls arrive while no round is open at all, so we cache just enough to reject them with zero
// database calls. Lives on the warm serverless instance only (a cold start, or a different
// concurrent instance under load, just falls through to a real read) -- it's a pure speed-up,
// never a source of truth. 1.5s is shorter than the admin/overlay's own ~2s poll interval, so it
// can never meaningfully lag behind what's actually shown on screen.
type PhaseCache = { phase: StreamRacesState['phase']; id: number; playerCount: number; cachedAt: number }
let phaseCache: PhaseCache | null = null
const PHASE_CACHE_MS = 1_500

export async function POST(req: Request) {
  const secret = req.headers.get('x-streamerbot-secret')
  if (!process.env.STREAMERBOT_SECRET || secret !== process.env.STREAMERBOT_SECRET) {
    console.log('[stream-races/join] rejected: bad or missing secret header')
    return NextResponse.json({ error: 'Forbidden' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const username = typeof body?.username === 'string' ? body.username.trim() : ''
  const message = typeof body?.message === 'string' ? body.message : ''
  const platform: Platform = body?.platform === 'kick' ? 'kick' : 'twitch'
  if (!username || !message) return NextResponse.json({ error: 'Missing username or message.' }, { status: 400 })

  if (phaseCache && Date.now() - phaseCache.cachedAt < PHASE_CACHE_MS && phaseCache.phase !== 'open') {
    return respond(false, phaseCache.id, phaseCache.playerCount, 'not-open')
  }

  const supabase = createAdminClient()

  // One round trip for both rows instead of two separate reads -- only reached when a round might
  // actually be open (the cache said so, or the cache was stale and we need a real answer anyway).
  const { data: rows } = await supabase
    .from('overlay_state')
    .select('id, data')
    .in('id', [STREAM_RACES_ID, STREAM_RACES_BLACKLIST_ID])
  const peekState = parse(rows?.find(r => r.id === STREAM_RACES_ID)?.data)
  phaseCache = { phase: peekState.phase, id: peekState.id, playerCount: peekState.players.length, cachedAt: Date.now() }

  if (peekState.phase !== 'open') return respond(false, peekState.id, peekState.players.length, 'not-open')
  if (!USERNAME_PATTERN.test(username)) return respond(false, peekState.id, peekState.players.length, 'invalid-name')
  if (!matchesKeyword(message, peekState.keyword)) return respond(false, peekState.id, peekState.players.length, 'no-match')

  const blacklist = parseBlacklist(rows?.find(r => r.id === STREAM_RACES_BLACKLIST_ID)?.data)
  if (blacklist.names.some(n => n.toLowerCase() === username.toLowerCase())) {
    return respond(false, peekState.id, peekState.players.length, 'blacklisted')
  }

  // Optimistic-concurrency retry (same technique as /api/puzzle/guess): several chat joins can
  // land within milliseconds of each other, each appending to the same players array. Left exactly
  // as-is -- this is what keeps joins from silently vanishing when chat is busiest, which is
  // precisely when it matters most, so it's not a place to cut corners for the sake of speed.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase
      .from('overlay_state')
      .select('data, updated_at')
      .eq('id', STREAM_RACES_ID)
      .maybeSingle()
    if (error || !data) return NextResponse.json({ error: error?.message ?? 'Round not found.' }, { status: 500 })

    const state = parse(data.data)
    if (state.phase !== 'open') return respond(false, state.id, state.players.length, 'not-open')
    // Per-platform, not just per-name: Twitch and Kick accounts are unrelated identities, so the
    // same display name can legitimately join once from each (this also covers Kristian/Simon
    // testing under their own name on both sites at once).
    if (state.players.some(p => p.name.toLowerCase() === username.toLowerCase() && p.platform === platform)) {
      return respond(false, state.id, state.players.length, 'duplicate')
    }
    if (state.players.length >= MAX_PLAYERS) return respond(false, state.id, state.players.length, 'full')

    const nextPlayers = [...state.players, { name: username, platform }]
    const { data: updated, error: writeError } = await supabase
      .from('overlay_state')
      .update({ data: { ...state, players: nextPlayers }, updated_at: new Date().toISOString() })
      .eq('id', STREAM_RACES_ID)
      .eq('updated_at', data.updated_at)
      .select('data')
    if (writeError) return NextResponse.json({ error: writeError.message }, { status: 500 })
    if (updated && updated.length > 0) return respond(true, state.id, nextPlayers.length)
    // Lost the race against a concurrent join -- loop and retry against the fresh row.
  }
  return respond(false, peekState.id, peekState.players.length, 'conflict')
}
