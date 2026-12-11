// Server-only orchestration for Stream Races: building a race and lazily finalizing the
// "Start race" countdown. Imports streamRacesFairness.ts (node:crypto) and the Supabase admin
// client, so this must never be imported by a client component -- only by API routes.
import { createAdminClient } from '@/lib/supabase'
import {
  EMPTY_STREAM_RACES, EMPTY_STREAM_RACES_STATS, STREAM_RACES_ID, STREAM_RACES_STATS_ID,
  applyRaceResult, buildRace, computeClientSeed, deriveRace,
  type StreamRacesState, type StreamRacesStats,
} from '@/lib/streamRaces'
import { createSeededPick } from '@/lib/streamRacesFairness'

function parse(data: unknown): StreamRacesState {
  return { ...EMPTY_STREAM_RACES, ...((data as Partial<StreamRacesState>) ?? {}) }
}

function parseStats(data: unknown): StreamRacesStats {
  return { ...EMPTY_STREAM_RACES_STATS, ...((data as Partial<StreamRacesStats>) ?? {}) }
}

/** Builds the race for this specific attempt (the initial start, or any reroll), using the
 * round's committed serverSeed + the locked-in player list + which attempt this is -- see
 * streamRacesFairness.ts. Bumping buildNonce per attempt means a reroll produces a genuinely
 * different (but still fully reproducible/provable) outcome from the same seed. */
export function buildNextRace(current: StreamRacesState): Pick<StreamRacesState, 'legs' | 'clientSeed' | 'buildNonce'> {
  if (!current.serverSeed) throw new Error('No server seed committed for this round.')
  const clientSeed = computeClientSeed(current.players)
  const buildNonce = current.buildNonce + 1
  const pick = createSeededPick(current.serverSeed, `${clientSeed}:${buildNonce}`)
  return { legs: buildRace(current.players, pick), clientSeed, buildNonce }
}

/** Reads the current round and, if the entry countdown has elapsed and the race hasn't been built
 * yet, builds it now (locking in whoever has joined up to this exact moment) and persists it --
 * this is what lets "Start race" keep entries open for the whole countdown instead of locking them
 * the instant the button is clicked. Safe to call from any route that reads the round (the public
 * GET route, the admin tab's own polling): an optimistic-concurrency write means only the first
 * caller to notice actually performs the build; everyone else just gets the fresh result. */
export async function resolveLiveState(now = new Date()): Promise<StreamRacesState> {
  const supabase = createAdminClient()
  const { data } = await supabase.from('overlay_state').select('data, updated_at').eq('id', STREAM_RACES_ID).maybeSingle()
  if (!data) return EMPTY_STREAM_RACES
  const state = parse(data.data)
  if (state.phase !== 'open' || !state.lockAt || now.getTime() < Date.parse(state.lockAt)) return state

  const next: StreamRacesState = {
    ...state, phase: 'running', started: state.lockAt, lockAt: null, ...buildNextRace(state),
  }
  const { data: updated } = await supabase
    .from('overlay_state')
    .update({ data: next, updated_at: new Date().toISOString() })
    .eq('id', STREAM_RACES_ID)
    .eq('updated_at', data.updated_at)
    .select('data')
  if (updated && updated.length > 0) return next
  // Lost the race to another concurrent caller -- they already finalized it, re-read fresh.
  const { data: fresh } = await supabase.from('overlay_state').select('data').eq('id', STREAM_RACES_ID).maybeSingle()
  return fresh ? parse(fresh.data) : state
}

/** Reads cross-round player stats and, the first time any poll notices a race has actually
 * finished (its winner screen would show), credits a join to everyone who raced and a placing to
 * the top 3 -- then persists that so it survives the round itself being reset. `recordKey` (round
 * id + build attempt) guards against crediting the same race twice when several clients poll
 * around the moment it concludes. Called once per /api/stream-races request, same as
 * resolveLiveState -- cheap when there's nothing new to record (one read, no write). */
export async function resolveStats(state: StreamRacesState, now: number): Promise<StreamRacesStats> {
  const supabase = createAdminClient()
  const { data } = await supabase.from('overlay_state').select('data, updated_at').eq('id', STREAM_RACES_STATS_ID).maybeSingle()
  const stats = parseStats(data?.data)

  if (state.phase !== 'running' || state.legs.length === 0) return stats
  const derived = deriveRace(state, now)
  if (derived.displayPhase !== 'winner' || derived.podium.length === 0) return stats
  const recordKey = `${state.id}:${state.buildNonce}`
  if (stats.lastRecordedKey === recordKey) return stats

  const next = applyRaceResult(stats, state.players, derived.podium, recordKey)
  if (!data) {
    await supabase.from('overlay_state').upsert({ id: STREAM_RACES_STATS_ID, data: next, updated_at: new Date().toISOString() })
    return next
  }
  const { data: updated } = await supabase
    .from('overlay_state')
    .update({ data: next, updated_at: new Date().toISOString() })
    .eq('id', STREAM_RACES_STATS_ID)
    .eq('updated_at', data.updated_at)
    .select('data')
  if (updated && updated.length > 0) return next
  // Lost the race to a concurrent recorder -- they already credited this exact race, don't double it.
  const { data: fresh } = await supabase.from('overlay_state').select('data').eq('id', STREAM_RACES_STATS_ID).maybeSingle()
  return fresh ? parseStats(fresh.data) : stats
}
