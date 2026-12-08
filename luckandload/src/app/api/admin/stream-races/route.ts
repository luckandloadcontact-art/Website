import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { randomInt } from 'node:crypto'
import { authOptions } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase'
import { SITE_URL } from '@/lib/guides'
import {
  buildRace, EMPTY_STREAM_RACES, MAX_PLAYERS, STREAM_RACES_ID, sampleJoinedPlayers,
  type StreamRacesGame, type StreamRacesState,
} from '@/lib/streamRaces'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs' // randomInt below needs node:crypto, not the Edge runtime

async function requireStaff() {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role
  if (!session || (role !== 'admin' && role !== 'mod')) return null
  return session
}

function pick(max: number) {
  return randomInt(max)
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

// So the admin tab can render a ready-to-paste Streamer.bot snippet without ever exposing the
// secret on a public page.
export async function GET() {
  if (!(await requireStaff())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return NextResponse.json({
    joinUrl: `${SITE_URL}/api/stream-races/join`,
    secret: process.env.STREAMERBOT_SECRET ?? null,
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
        const next: StreamRacesState = {
          phase: 'open', game, id: current.id + 1, keyword: keywordRaw ? keywordRaw.slice(0, 30) : 'hype',
          started: null, players: [], legs: [],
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
        const legs = buildRace(current.players, pick)
        const next: StreamRacesState = { ...current, phase: 'running', started: new Date().toISOString(), legs }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'reroll': {
        // Re-runs the race on the SAME player list -- for the 2nd+ giveaway of a stream, no need
        // to re-collect chat entries from scratch.
        if (current.players.length === 0) return NextResponse.json({ error: 'No players to reroll.' }, { status: 400 })
        const legs = buildRace(current.players, pick)
        const next: StreamRacesState = { ...current, phase: 'running', started: new Date().toISOString(), legs }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      case 'reset': {
        const next: StreamRacesState = { ...EMPTY_STREAM_RACES, id: current.id }
        await save(next)
        return NextResponse.json({ ok: true, state: next })
      }
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 })
    }
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 })
  }
}
