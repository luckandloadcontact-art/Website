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

// Logged while we're first wiring up Streamer.bot -- this endpoint gets at most a few calls per
// minute even on a busy stream, so this costs nothing and is the only way to see WHY a join was
// rejected (Streamer.bot's own C# action deliberately swallows all errors so a network hiccup
// never breaks other chat actions, so nothing shows up on that side either).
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
  console.log('[stream-races/join] received', { username, message, platform })
  if (!username || !message) return NextResponse.json({ error: 'Missing username or message.' }, { status: 400 })

  const supabase = createAdminClient()

  // Cheap path first: most chat messages arrive while no round is open at all, so the common
  // case never pays for the read-modify-write retry loop below, only this one read.
  const peek = await supabase.from('overlay_state').select('data').eq('id', STREAM_RACES_ID).maybeSingle()
  const peekState = parse(peek.data?.data)
  if (peekState.phase !== 'open') return respond(false, peekState.id, peekState.players.length, 'not-open')
  if (!USERNAME_PATTERN.test(username)) return respond(false, peekState.id, peekState.players.length, 'invalid-name')
  if (!matchesKeyword(message, peekState.keyword)) return respond(false, peekState.id, peekState.players.length, 'no-match')

  const blacklistRow = await supabase.from('overlay_state').select('data').eq('id', STREAM_RACES_BLACKLIST_ID).maybeSingle()
  const blacklist = parseBlacklist(blacklistRow.data?.data)
  if (blacklist.names.some(n => n.toLowerCase() === username.toLowerCase())) {
    return respond(false, peekState.id, peekState.players.length, 'blacklisted')
  }

  // Optimistic-concurrency retry (same technique as /api/puzzle/guess): several chat joins can
  // land within milliseconds of each other, each appending to the same players array.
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
