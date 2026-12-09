import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase'
import { SITE_URL } from '@/lib/guides'
import {
  COUNTDOWN_MS, buildRace, computeClientSeed, EMPTY_BLACKLIST, EMPTY_STREAM_RACES, MAX_PLAYERS,
  STREAM_RACES_BLACKLIST_ID, STREAM_RACES_ID, sampleJoinedPlayers,
  type Blacklist, type StreamRacesGame, type StreamRacesState,
} from '@/lib/streamRaces'
import { createSeededPick, generateServerSeed, hashServerSeed } from '@/lib/streamRacesFairness'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs' // the fairness module below needs node:crypto, not the Edge runtime

async function requireStaff() {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role
  if (!session || (role !== 'admin' && role !== 'mod')) return null
  return session
}

/** Builds the race for this specific attempt (the initial start, or any reroll), using the
 * round's committed serverSeed + the locked-in player list + which attempt this is -- see
 * src/lib/streamRacesFairness.ts. Bumping buildNonce per attempt means a reroll produces a
 * genuinely different (but still fully reproducible/provable) outcome from the same seed. */
function buildNextRace(current: StreamRacesState): Pick<StreamRacesState, 'legs' | 'clientSeed' | 'buildNonce'> {
  if (!current.serverSeed) throw new Error('No server seed committed for this round.')
  const clientSeed = computeClientSeed(current.players)
  const buildNonce = current.buildNonce + 1
  const pick = createSeededPick(current.serverSeed, `${clientSeed}:${buildNonce}`)
  return { legs: buildRace(current.players, pick), clientSeed, buildNonce }
}

async function loadState(): Promise<StreamRacesState> {
  const { data } = await createAdminClient().from('overlay_state').select('data').eq('id', STREAM_RACES_ID).maybeSingle()
  return { ...EMPTY_STREAM_RACES, ...((data?.data as Partial<StreamRacesState>) ?? {}) }
}

async function save(state: StreamRacesState) {
  const { error } = await createAdminClient()
    .from('overlay_state')
    .upsert({ id: STREAM_RACES_ID, data: state, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
}

async function loadBlacklist(): Promise<Blacklist> {
  const { data } = await createAdminClient().from('overlay_state').select('data').eq('id', STREAM_RACES_BLACKLIST_ID).maybeSingle()
  return { ...EMPTY_BLACKLIST, ...((data?.data as Partial<Blacklist>) ?? {}) }
}

async function saveBlacklist(blacklist: Blacklist) {
  const { error } = await createAdminClient()
    .from('overlay_state')
    .upsert({ id: STREAM_RACES_BLACKLIST_ID, data: blacklist, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
}

// So the admin tab can render a ready-to-paste Streamer.bot snippet without ever exposing the
// secret on a public page, and show/manage the blacklist.
export async function GET() {
  if (!(await requireStaff())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const blacklist = await loadBlacklist()
  return NextResponse.json({
    joinUrl: `${SITE_URL}/api/stream-races/join`,
    secret: process.env.STREAMERBOT_SECRET ?? null,
    blacklist: blacklist.names,
  })
}

export async function POST(req: Request) {
  if (!(await requireStaff())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const action = body?.action
  const current = await loadState()

  try {
    switch (action) {
      case 'open': {
        const game: StreamRacesGame = body?.game === 'cargo' ? 'cargo' : 'getaway'
        const keywordRaw = typeof body?.keyword === 'string' ? body.keyword.trim() : ''
        // Commit to a server seed now, before anyone can join -- only its hash is public until
        // entries close (see the public GET route), so it can't have been picked to favor anyone.
        const serverSeed = generateServerSeed()
        const next: StreamRacesState = {
          phase: 'open', game, id: current.id + 1, keyword: keywordRaw ? keywordRaw.slice(0, 30) : 'hype',
          started: null, players: [], legs: [],
          serverSeedHash: hashServerSeed(serverSeed), serverSeed, clientSeed: null, buildNonce: 0,
        }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'addTestRacers': {
        if (current.phase !== 'open') return NextResponse.json({ error: 'Open entries first.' }, { status: 400 })
        const existing = new Set(current.players.map(p => p.name.toLowerCase()))
        const toAdd = sampleJoinedPlayers().filter(p => !existing.has(p.name.toLowerCase()))
        const next: StreamRacesState = { ...current, players: [...current.players, ...toAdd].slice(0, MAX_PLAYERS) }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'removePlayer': {
        const name = typeof body?.name === 'string' ? body.name : ''
        const next: StreamRacesState = { ...current, players: current.players.filter(p => p.name.toLowerCase() !== name.toLowerCase()) }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'start': {
        if (current.phase !== 'open') return NextResponse.json({ error: 'Open entries first.' }, { status: 400 })
        if (current.players.length === 0) return NextResponse.json({ error: 'No players joined yet.' }, { status: 400 })
        // `started` in the future -- every client (overlay, admin preview) shows a countdown until
        // this moment, then starts animating. Entries are already closed (phase is 'running').
        // The player list is now locked, so the serverSeed is safe to reveal (the public GET route
        // starts including it from this point on -- phase is no longer 'open').
        const next: StreamRacesState = {
          ...current, phase: 'running', started: new Date(Date.now() + COUNTDOWN_MS).toISOString(),
          ...buildNextRace(current),
        }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'reroll': {
        // Re-runs the race on the SAME player list -- for the 2nd+ giveaway of a stream, no need
        // to re-collect chat entries from scratch. Still provably fair: same committed serverSeed,
        // but buildNonce bumps so it's a genuinely different (and separately verifiable) outcome.
        if (current.players.length === 0) return NextResponse.json({ error: 'No players to reroll.' }, { status: 400 })
        const next: StreamRacesState = { ...current, phase: 'running', started: new Date().toISOString(), ...buildNextRace(current) }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'reset': {
        const next: StreamRacesState = { ...EMPTY_STREAM_RACES, id: current.id }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'blacklistAdd': {
        const name = typeof body?.name === 'string' ? body.name.trim() : ''
        if (!name) return NextResponse.json({ error: 'Missing name.' }, { status: 400 })
        const blacklist = await loadBlacklist()
        const exists = blacklist.names.some(n => n.toLowerCase() === name.toLowerCase())
        const nextBlacklist: Blacklist = exists ? blacklist : { names: [...blacklist.names, name] }
        await saveBlacklist(nextBlacklist)
        // Also drop them from the current lobby if they're already sitting in it.
        if (current.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
          await save({ ...current, players: current.players.filter(p => p.name.toLowerCase() !== name.toLowerCase()) })
        }
        return NextResponse.json({ ok: true, blacklist: nextBlacklist.names })
      }
      case 'blacklistRemove': {
        const name = typeof body?.name === 'string' ? body.name : ''
        const blacklist = await loadBlacklist()
        const nextBlacklist: Blacklist = { names: blacklist.names.filter(n => n.toLowerCase() !== name.toLowerCase()) }
        await saveBlacklist(nextBlacklist)
        return NextResponse.json({ ok: true, blacklist: nextBlacklist.names })
      }
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 })
    }
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 })
  }
}
