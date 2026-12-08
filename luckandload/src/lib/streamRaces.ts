// Stream Races: a chat-triggered giveaway. Viewers type the round's keyword (default "hype") in
// Kick or Twitch chat -- Streamer.bot forwards that to /api/stream-races/join -- and the hosts
// manually start (or reroll) an animated 3-leg elimination race live to pick a winner. State lives
// in the generic `overlay_state` table (same table Word Ban and Chat vs L&L already use), one row
// keyed by STREAM_RACES_ID. Types and pure game logic only, so both API routes and the client
// overlay/admin widgets can share one copy of the algorithm.

export const STREAM_RACES_ID = 'stream-races'
export const MAX_PLAYERS = 30
export const USERNAME_PATTERN = /^[a-z0-9_-]{1,50}$/i
export const SAMPLE_NAMES = [
  'LuckyLina', 'Nordlys', 'ByteBandit', 'VaultVera', 'PixelPanda',
  'Hugo', 'SpinnSander', 'LowkeyLiv', 'GhostMads', 'Nora',
]
// Rehearsal data only ("Add test racers" in admin) -- alternates platform so both colors/badges
// are visible without needing real chat joins from both sites.
export type StreamRacesGame = 'getaway' | 'cargo'
// Only these three are ever persisted. "winner" is a DISPLAY-only state, derived from elapsed
// time vs. the final leg's duration (see deriveRace) -- nothing ever writes it back to storage.
export type StreamRacesPhase = 'idle' | 'open' | 'running'
export type StreamRacesDisplayPhase = StreamRacesPhase | 'winner'

export type Platform = 'twitch' | 'kick'
// Official brand colors, used to color a player's name wherever it's shown (joined list, leaders,
// car labels, winner banner) so viewers can see at a glance which chat someone joined from.
export const PLATFORM_COLORS: Record<Platform, string> = { twitch: '#9146FF', kick: '#53FC18' }

export const GAMES: Record<StreamRacesGame, { title: string; stages: string[] }> = {
  getaway: { title: 'Getaway Run', stages: ['The Alley', 'The Bridge', 'The Exit'] },
  cargo: { title: 'Cargo Run', stages: ['Loading Bay', 'The Aisle', 'Dispatch'] },
}

export type JoinedPlayer = { name: string; platform: Platform }

// Rehearsal data only ("Add test racers" in admin) -- alternates platform so both colors/badges
// are visible without needing real chat joins from both sites.
export function sampleJoinedPlayers(): JoinedPlayer[] {
  return SAMPLE_NAMES.map((name, i) => ({ name, platform: i % 2 === 0 ? 'twitch' : 'kick' }))
}

export type Racer = {
  name: string
  platform: Platform
  lane: number
  color: string
  delayBeat: number
  points: number[]
  driveMs: number
}

export type Leg = {
  racers: Racer[]
  rank: Racer[]
  out: string[]
  duration: number
  final: boolean
}

export type StreamRacesState = {
  phase: StreamRacesPhase
  game: StreamRacesGame
  id: number
  keyword: string
  started: string | null // ISO
  players: JoinedPlayer[] // join order, deduped case-insensitively by name
  legs: Leg[]
}

export type StreamRacesResponse = StreamRacesState & { serverNow: string }

export const EMPTY_STREAM_RACES: StreamRacesState = {
  phase: 'idle', game: 'getaway', id: 0, keyword: 'hype', started: null, players: [], legs: [],
}

const COLORS = ['#59edb0', '#ffd273', '#2dd4d4', '#ffa8c7', '#7de9fc', '#d4b33a', '#c3ed70', '#1ce479']
export const PACE = [10_000, 10_000, 14_000]
export const CHECKPOINT_MS = 4_000
const INTERVALS = 10

function shuffled<T>(items: T[], pick: (max: number) => number): T[] {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = pick(i + 1)
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy
}

/** Builds a full 3-leg elimination race once, synchronously, from the current player list and a
 * random int source `pick(max)` in [0,max). Everything after this is pure elapsed-time replay
 * (see deriveRace) -- no further randomness is ever needed. */
export function buildRace(players: JoinedPlayer[], pick: (max: number) => number): Leg[] {
  const float = () => pick(10_001) / 10_000
  // Typed as {name,platform,color} throughout -- `lane` is always re-derived from the per-leg map
  // index below (never read off `group` itself), so it must not appear in this shape at all, or
  // reassigning `group` further down (to the same shape) becomes a type error.
  let group: { name: string; platform: Platform; color: string }[] = shuffled(players, pick).map((player, index) => ({
    name: player.name, platform: player.platform, color: COLORS[index % COLORS.length],
  }))

  return PACE.map((duration, index) => {
    const final = index === PACE.length - 1
    const racers: Racer[] = group.map((driver, lane) => {
      const delayBeat = float() < 0.65 ? 2 + pick(5) : -1
      const speeds = Array.from({ length: INTERVALS }, (_, beat) => (beat === delayBeat ? 0.1 : 0.58 + float() * 0.84))
      const points = [0]
      for (const speed of speeds) points.push(points[points.length - 1] + speed)
      const base = final ? 0.82 + float() * 0.15 : 0.72 + float() * 0.25
      const lastPoint = points[points.length - 1]
      return { ...driver, lane, delayBeat, points: points.map(p => (p * base) / lastPoint), driveMs: duration }
    })

    let rank = racers.slice().sort((a, b) => b.points[b.points.length - 1] - a.points[a.points.length - 1])
    if (final) {
      // Resolve ties randomly and stagger finish times so the camera shows a clean sequence.
      rank = shuffled(racers, pick).sort((a, b) => b.points[b.points.length - 1] - a.points[a.points.length - 1])
      rank.forEach((racer, place) => {
        const end = racer.points[racer.points.length - 1]
        racer.points = racer.points.map(p => p / end)
        racer.driveMs = duration - 600 + place * 250
      })
    }
    const keep = final ? 1 : Math.min(rank.length, Math.max(2, Math.ceil(rank.length * (index === 0 ? 0.56 : 0.45))))
    group = rank.slice(0, keep).map(({ name, platform, color }) => ({ name, platform, color }))
    return { racers, rank, out: final ? [] : rank.slice(keep).map(r => r.name), duration, final }
  })
}

export function progress(racer: Racer, time: number): number {
  const ratio = Math.max(0, Math.min(1, time / racer.driveMs))
  const point = Math.min(INTERVALS - 1, Math.floor(ratio * INTERVALS))
  const fraction = ratio * INTERVALS - point
  return racer.points[point] + (racer.points[point + 1] - racer.points[point]) * fraction
}

export type RacerFrame = {
  name: string
  platform: Platform
  color: string
  lane: number
  progress: number
  delayed: boolean
  out: boolean
}

export type RaceFrame = {
  index: number
  stopped: boolean
  racers: RacerFrame[]
  leaders: JoinedPlayer[]
  final: boolean
  out: string[]
  remaining: number
}

export type DerivedRace = {
  displayPhase: StreamRacesDisplayPhase
  race: RaceFrame | null
  eliminated: string[]
  winner: JoinedPlayer | null
}

/** Reconstructs the current animation frame purely from the stored snapshot + wall-clock time --
 * no server-side ticking, no stored "winner" phase. Both the overlay and the admin preview call
 * this with their own locally-driven `now` (via requestAnimationFrame) between polls. */
export function deriveRace(stored: StreamRacesState, now: number): DerivedRace {
  if (stored.phase !== 'running' || !stored.started || stored.legs.length === 0) {
    return { displayPhase: stored.phase, race: null, eliminated: [], winner: null }
  }
  const started = Date.parse(stored.started)
  const elapsed = Math.max(0, now - started)
  const cursors = [0, PACE[0] + CHECKPOINT_MS, PACE[0] + PACE[1] + CHECKPOINT_MS * 2]
  const index = elapsed >= cursors[2] ? 2 : elapsed >= cursors[1] ? 1 : 0
  const local = elapsed - cursors[index]
  const leg = stored.legs[index]
  const raceOver = index === 2 && local >= leg.duration
  const stopped = !leg.final && local >= leg.duration
  const at = Math.min(Math.max(local, 0), leg.duration)

  const racers: RacerFrame[] = leg.racers.map(racer => ({
    name: racer.name,
    platform: racer.platform,
    color: racer.color,
    lane: racer.lane,
    progress: progress(racer, at),
    delayed: !stopped && Math.floor((at / racer.driveMs) * INTERVALS) === racer.delayBeat,
    out: stopped && leg.out.includes(racer.name),
  }))
  const byProgress = () => racers.slice().sort((a, b) => b.progress - a.progress).map(r => ({ name: r.name, platform: r.platform }))
  const leaders = (at === leg.duration ? leg.rank.map(r => ({ name: r.name, platform: r.platform })) : byProgress()).slice(0, 3)
  const eliminated = stored.legs.slice(0, index + (stopped ? 1 : 0)).flatMap(part => part.out)

  return {
    displayPhase: raceOver ? 'winner' : 'running',
    race: {
      index, stopped, racers, leaders, final: leg.final,
      out: stopped ? leg.out : [],
      remaining: stopped ? leg.racers.length - leg.out.length : leg.racers.length,
    },
    eliminated,
    winner: raceOver ? { name: leg.rank[0].name, platform: leg.rank[0].platform } : null,
  }
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Word-boundary, case-insensitive match -- "HYPE!!!" and "lets go hype" count, "hyped" doesn't. */
export function matchesKeyword(message: string, keyword: string): boolean {
  const safe = escapeRegExp(keyword.trim())
  if (!safe) return false
  return new RegExp(`\\b${safe}\\b`, 'i').test(message)
}
