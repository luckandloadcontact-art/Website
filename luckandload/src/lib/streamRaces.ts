// Stream Races: a chat-triggered giveaway. Viewers type the round's keyword (default "hype") in
// Kick or Twitch chat -- Streamer.bot forwards that to /api/stream-races/join -- and the hosts
// manually start (or reroll) an animated 3-leg elimination race live to pick a winner. State lives
// in the generic `overlay_state` table (same table Word Ban and Chat vs L&L already use), one row
// keyed by STREAM_RACES_ID. Types and pure game logic only, so both API routes and the client
// overlay/admin widgets can share one copy of the algorithm.

export const STREAM_RACES_ID = 'stream-races'
// A separate, persistent overlay_state row (survives resets/rerolls, unlike the round itself) --
// names here can never join, e.g. chat bots like Botrix that post messages under their own name.
export const STREAM_RACES_BLACKLIST_ID = 'stream-races-blacklist'
export const MAX_PLAYERS = 30
export const USERNAME_PATTERN = /^[a-z0-9_-]{1,50}$/i

export type Blacklist = { names: string[] }
// Seeded with the obvious bot-account default; once an admin adds/removes anything, the real
// stored row takes over completely (including removing "botrix" itself, if ever wanted).
export const EMPTY_BLACKLIST: Blacklist = { names: ['botrix'] }
export const SAMPLE_NAMES = [
  'LuckyLina', 'Nordlys', 'ByteBandit', 'VaultVera', 'PixelPanda',
  'Hugo', 'SpinnSander', 'LowkeyLiv', 'GhostMads', 'Nora',
]

export type StreamRacesGame = 'getaway' | 'cargo'
// Only these three are ever persisted. "countdown" and "winner" are DISPLAY-only states, both
// derived from elapsed time vs. `started` (see deriveRace) -- nothing ever writes them back to
// storage: `started` is simply set to a timestamp in the FUTURE when "Start race" is pressed,
// and every client just shows a countdown until that moment arrives, then starts animating.
export type StreamRacesPhase = 'idle' | 'open' | 'running'
export type StreamRacesDisplayPhase = StreamRacesPhase | 'countdown' | 'winner'
// How long the "get ready" countdown lasts after "Start race" is pressed, before the race itself
// actually begins. Entries are closed during this window (phase is already 'running').
export const COUNTDOWN_MS = 60_000

export type Platform = 'twitch' | 'kick'
// Official brand colors, used to color a player's name wherever it's shown (joined list, leaders,
// car labels, winner banner) so viewers can see at a glance which chat someone joined from.
export const PLATFORM_COLORS: Record<Platform, string> = { twitch: '#9146FF', kick: '#53FC18' }
// Used for both "in danger of elimination" (live, not locked in yet) and "eliminated" cars/names.
export const DANGER_COLOR = '#ff3b4a'
// Same hex as the gold-400 Tailwind token -- used wherever a name is drawn with a plain CSS
// `color` (canvas text, inline styles) instead of a Tailwind class, so it can't drift from it.
export const LAST_WINNER_COLOR = '#d4b33a'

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
  delayBeat: number // -1 if this racer doesn't hit a crate this leg; occupies delayBeat AND delayBeat+1
  points: number[] // RAW cumulative distance per beat boundary (length INTERVALS+1), NOT normalized
  beatMs: number // nominal ms per beat this leg (same for every racer in the leg) -- used by progress()
}

export type Leg = {
  racers: Racer[]
  rank: Racer[] // sorted by finish time (soonest first); DNFs (never reached the line) sorted last
  out: string[]
  duration: number // ms until this leg visually concludes -- see buildRace for how this is decided
  keep: number // how many racers qualify out of this leg (1 for the final leg)
  final: boolean
}

export type StreamRacesState = {
  phase: StreamRacesPhase
  game: StreamRacesGame
  id: number
  keyword: string
  started: string | null // ISO
  // Set by "Start race" to now + COUNTDOWN_MS, while `phase` stays 'open' -- entries keep being
  // accepted for the whole countdown. Cleared once the race is actually built (see
  // streamRacesEngine.ts's resolveLiveState, which performs that build lazily once this passes).
  lockAt: string | null
  players: JoinedPlayer[] // join order, deduped case-insensitively by name+platform
  legs: Leg[]
  // Provably-fair commit/reveal -- see src/lib/streamRacesFairness.ts for the full explanation.
  // serverSeedHash is published the moment entries open (the commitment); serverSeed itself is
  // generated then too but kept hidden -- the public GET route strips it back out to null while
  // phase is still 'open'. clientSeed/buildNonce are only set once a race (start or reroll) has
  // actually been built, since they're derived from the locked-in player list + which build it is.
  serverSeedHash: string | null
  serverSeed: string | null
  clientSeed: string | null
  buildNonce: number
}

// Cross-round stats: how many times each player has joined, and how their finishes stack up --
// lives in its own persistent overlay_state row (same idea as the blacklist), so it survives
// "Reset"/"Open entries" on the round itself. Recorded automatically once per race (see
// streamRacesEngine.ts's resolveStats) the moment its winner screen first appears.
export const STREAM_RACES_STATS_ID = 'stream-races-stats'

export type PlayerStats = {
  name: string
  platform: Platform
  joins: number // races they were in the locked-in player list for
  wins: number // 1st place finishes
  seconds: number // 2nd place finishes
  thirds: number // 3rd place finishes
}

export type StreamRacesStats = {
  players: PlayerStats[]
  // The exact race last credited (round id + build attempt), so a race is only ever counted once
  // even though several clients poll and could all notice "it just finished" around the same time.
  lastRecordedKey: string | null
  lastWinner: JoinedPlayer | null
}

export const EMPTY_STREAM_RACES_STATS: StreamRacesStats = { players: [], lastRecordedKey: null, lastWinner: null }

function statsKey(name: string, platform: Platform) {
  return `${platform}:${name.toLowerCase()}`
}

/** Pure: applies one race's result onto existing stats -- a join for everyone who raced, a
 * placing for the top 3. Exported so it's easy to reason about/test on its own; the actual
 * read-modify-write against Supabase lives in streamRacesEngine.ts. */
export function applyRaceResult(
  stats: StreamRacesStats, players: JoinedPlayer[], podium: JoinedPlayer[], recordKey: string
): StreamRacesStats {
  const byKey = new Map(stats.players.map(p => [statsKey(p.name, p.platform), { ...p }]))
  for (const player of players) {
    const key = statsKey(player.name, player.platform)
    const existing = byKey.get(key) ?? { name: player.name, platform: player.platform, joins: 0, wins: 0, seconds: 0, thirds: 0 }
    byKey.set(key, { ...existing, name: player.name, joins: existing.joins + 1 })
  }
  podium.forEach((player, place) => {
    const entry = byKey.get(statsKey(player.name, player.platform))
    if (!entry) return
    if (place === 0) entry.wins += 1
    else if (place === 1) entry.seconds += 1
    else if (place === 2) entry.thirds += 1
  })
  return { players: Array.from(byKey.values()), lastRecordedKey: recordKey, lastWinner: podium[0] ?? stats.lastWinner }
}

/** Ranked by most 1st-place finishes -- "what gives away the prize", per Kristian. Only players
 * who've actually won at least once show up here. */
export function winsLeaderboard(stats: StreamRacesStats, limit = 10): PlayerStats[] {
  return stats.players.filter(p => p.wins > 0).sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name)).slice(0, limit)
}

/** The fun one: joined the most races without ever placing 1st. */
export function mostUnluckyLeaderboard(stats: StreamRacesStats, limit = 10): PlayerStats[] {
  return stats.players
    .filter(p => p.wins === 0 && p.joins > 0)
    .sort((a, b) => b.joins - a.joins || a.name.localeCompare(b.name))
    .slice(0, limit)
}

export type StreamRacesResponse = StreamRacesState & { serverNow: string; stats: StreamRacesStats }

/** The provably-fair "client seed" for a round: a plain, reproducible fingerprint of exactly who
 * had joined (and from which platform) at the moment entries closed. Pure JS, no crypto needed --
 * anyone can recompute this themselves from the player list alone. */
export function computeClientSeed(players: JoinedPlayer[]): string {
  return players.map(p => `${p.platform}:${p.name.toLowerCase()}`).join(',')
}

export const EMPTY_STREAM_RACES: StreamRacesState = {
  phase: 'idle', game: 'cargo', id: 0, keyword: 'hype', started: null, lockAt: null, players: [], legs: [],
  serverSeedHash: null, serverSeed: null, clientSeed: null, buildNonce: 0,
}

// How far behind real time the public /stream-races page deliberately renders, so it can never
// show a race outcome before it's already aired on stream (streams themselves run a few seconds
// delayed too). Tune this up if it turns out to lag behind Kristian's actual stream delay.
export const PUBLIC_RACE_DELAY_MS = 8_000

const COLORS = ['#59edb0', '#ffd273', '#2dd4d4', '#ffa8c7', '#7de9fc', '#d4b33a', '#c3ed70', '#1ce479']
// Nominal ms per leg -- a leg can end EARLIER than this (once enough racers actually cross the
// line), never later. Only controls how long each "beat" of racing takes in real time; raising it
// slows the whole race down for suspense without touching the reachability math (TRACK_UNITS,
// DELAY_CHANCE etc. are all in beat-units, not ms).
export const PACE = [18_000, 18_000, 22_000]
export const CHECKPOINT_MS = 4_000
const INTERVALS = 10
// A racer "finishes" a leg once their raw cumulative speed reaches this many units. Average speed
// per beat is ~1.0 (range 0.58-1.42) over 10 beats, so setting this to 10 (one unit per beat) would
// mean roughly HALF of all racers -- even with no crate at all -- mathematically can't reach it
// within the leg, which defeats the "the car must reach the line" requirement entirely. Set low
// enough that an un-delayed racer reaches it almost every time (every single beat alone already
// covers at least 0.58 units, so 6 is comfortably reachable even on a run of bad luck), while a
// crate (costing ~1.9 units across its two stalled beats, see STALL_SPEED) still meaningfully
// risks a DNF -- a real, but not guaranteed, elimination risk.
const TRACK_UNITS = 6
// Lowered from the original 0.65 because a crate is now twice as long (two stalled beats instead
// of one) and much slower (0.05 vs the old 0.10) -- more punishing per hit, so it needs to land
// less often to keep legs from feeling like a slog.
const DELAY_CHANCE = 0.35
const STALL_SPEED = 0.05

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

/** First nominal-time (ms) at which a racer's raw cumulative curve reaches TRACK_UNITS, or null if
 * it never does within the leg's beats (a DNF -- they simply didn't make the line in time). */
function finishTime(points: number[], beatMs: number): number | null {
  if (points[points.length - 1] < TRACK_UNITS) return null
  for (let i = 1; i < points.length; i++) {
    if (points[i] >= TRACK_UNITS) {
      const prev = points[i - 1]
      const frac = (TRACK_UNITS - prev) / (points[i] - prev)
      return (i - 1 + frac) * beatMs
    }
  }
  return null // unreachable given the guard above
}

type RankedRacer = { racer: Racer; finishMs: number | null }

/** Sooner finish wins; DNFs always rank below any finisher; among DNFs (or exact ties), whoever
 * covered more raw distance ranks higher. `shuffled()` before this randomizes exact-tie order. */
function compareFinish(a: RankedRacer, b: RankedRacer): number {
  if (a.finishMs !== null && b.finishMs !== null) return a.finishMs - b.finishMs
  if (a.finishMs !== null) return -1
  if (b.finishMs !== null) return 1
  const aTotal = a.racer.points[a.racer.points.length - 1]
  const bTotal = b.racer.points[b.racer.points.length - 1]
  return bTotal - aTotal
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
  // Tracks who has already hit a crate in an earlier leg this race, so we can guarantee a drop by
  // the final leg for anyone who's gone all this way without one yet (see `mustDrop` below).
  const droppedBefore = new Set<string>()

  return PACE.map((nominalMs, index) => {
    const final = index === PACE.length - 1
    const beatMs = nominalMs / INTERVALS
    const racers: Racer[] = group.map((driver, lane) => {
      const mustDrop = final && !droppedBefore.has(driver.name)
      const hasDelay = mustDrop || float() < DELAY_CHANCE
      const delayBeat = hasDelay ? pick(7) : -1 // occupies this beat AND the next one
      if (hasDelay) droppedBefore.add(driver.name)
      const speeds = Array.from({ length: INTERVALS }, (_, beat) =>
        beat === delayBeat || beat === delayBeat + 1 ? STALL_SPEED : 0.58 + float() * 0.84
      )
      const points = [0]
      for (const speed of speeds) points.push(points[points.length - 1] + speed)
      return { ...driver, lane, delayBeat, points, beatMs }
    })

    const withFinish: RankedRacer[] = shuffled(
      racers.map(racer => ({ racer, finishMs: finishTime(racer.points, beatMs) })),
      pick
    ).sort(compareFinish)
    const keep = final ? 1 : Math.min(racers.length, Math.max(2, Math.ceil(racers.length * (index === 0 ? 0.56 : 0.45))))
    const rank = withFinish.map(r => r.racer)
    const out = final ? [] : rank.slice(keep).map(r => r.name)
    // The leg ends the moment the last QUALIFYING racer actually crosses the line -- not at some
    // arbitrary clock time -- so nobody advances without having visibly reached the finish. Only
    // falls back to the nominal duration if fewer than `keep` racers ever reach it (very unlucky).
    const duration = withFinish[keep - 1].finishMs ?? nominalMs

    group = rank.slice(0, keep).map(({ name, platform, color }) => ({ name, platform, color }))
    return { racers, rank, out, duration, keep, final }
  })
}

/** Position (0-1) along the track at nominal-time `time` within this leg, clamped at 1 once the
 * racer has actually covered TRACK_UNITS of raw distance -- they don't overshoot past the line. */
export function progress(racer: Racer, time: number): number {
  const ratio = Math.max(0, time / racer.beatMs)
  const point = Math.min(INTERVALS - 1, Math.floor(ratio))
  const fraction = ratio - point
  const raw = racer.points[point] + (racer.points[point + 1] - racer.points[point]) * fraction
  return Math.min(1, raw / TRACK_UNITS)
}

export type RacerFrame = {
  name: string
  platform: Platform
  color: string
  lane: number
  progress: number
  delayed: boolean
  out: boolean
  // True while the race is still live and this racer is currently outside the qualifying zone --
  // not locked in yet (positions can still shift), just a heads-up that they need to catch up.
  danger: boolean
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
  podium: JoinedPlayer[] // top 3 for the winner screen, [] until the race is actually over
}

/** Reconstructs the current animation frame purely from the stored snapshot + wall-clock time --
 * no server-side ticking, no stored "winner" phase. Both the overlay and the admin preview call
 * this with their own locally-driven `now` (via requestAnimationFrame) between polls. */
export function deriveRace(stored: StreamRacesState, now: number): DerivedRace {
  if (stored.phase === 'open') {
    // "Start race" sets `lockAt` to a future timestamp while entries stay open -- still within
    // the countdown window. The race itself is built lazily once `lockAt` passes (see
    // streamRacesEngine.ts), so a state snapshot can briefly still say 'open' with a past `lockAt`
    // right before the next poll picks up the now-built, 'running' state -- just show the
    // countdown clamped at zero for that brief moment rather than flickering back to 'open'.
    return { displayPhase: stored.lockAt ? 'countdown' : 'open', race: null, eliminated: [], winner: null, podium: [] }
  }
  if (stored.phase !== 'running' || !stored.started || stored.legs.length === 0) {
    return { displayPhase: stored.phase, race: null, eliminated: [], winner: null, podium: [] }
  }
  const started = Date.parse(stored.started)
  const elapsed = Math.max(0, now - started)
  // Built from each leg's own ACTUAL duration (which varies leg to leg now that a leg ends when
  // racers really cross the line, not at a fixed nominal time) -- using the nominal PACE constants
  // here instead would make the checkpoint pause after an early-finishing leg last far longer than
  // CHECKPOINT_MS, since the next leg wouldn't "start" until the nominal time had elapsed anyway.
  const cursors = [
    0,
    stored.legs[0].duration + CHECKPOINT_MS,
    stored.legs[0].duration + CHECKPOINT_MS + stored.legs[1].duration + CHECKPOINT_MS,
  ]
  const index = elapsed >= cursors[2] ? 2 : elapsed >= cursors[1] ? 1 : 0
  const local = elapsed - cursors[index]
  const leg = stored.legs[index]
  const raceOver = index === 2 && local >= leg.duration
  const stopped = !leg.final && local >= leg.duration
  const at = Math.min(Math.max(local, 0), leg.duration)

  const baseRacers = leg.racers.map(racer => {
    const beatIndex = Math.floor(at / racer.beatMs)
    return {
      name: racer.name,
      platform: racer.platform,
      color: racer.color,
      lane: racer.lane,
      progress: progress(racer, at),
      delayed: !stopped && (beatIndex === racer.delayBeat || beatIndex === racer.delayBeat + 1),
      out: stopped && leg.out.includes(racer.name),
    }
  })
  // Live-ranked, not the precomputed finish order -- so the "in danger" flag genuinely reflects
  // current positions and can keep shifting mid-leg, same as it would look on a real track. Only
  // meaningful on a checkpoint leg (where trailing racers actually get cut) -- on the final leg
  // there's a single winner, not an elimination cut, so nobody is flagged "in danger" there.
  const dangerNames = leg.final
    ? new Set<string>()
    : new Set(baseRacers.slice().sort((a, b) => b.progress - a.progress).slice(leg.keep).map(r => r.name))
  const racers: RacerFrame[] = baseRacers.map(r => ({ ...r, danger: !r.out && dangerNames.has(r.name) }))

  const byProgress = () => racers.slice().sort((a, b) => b.progress - a.progress).map(r => ({ name: r.name, platform: r.platform }))
  const leaders = (at === leg.duration ? leg.rank.map(r => ({ name: r.name, platform: r.platform })) : byProgress()).slice(0, 3)
  const eliminated = stored.legs.slice(0, index + (stopped ? 1 : 0)).flatMap(part => part.out)

  return {
    displayPhase: raceOver ? 'winner' : 'running',
    race: {
      index, stopped, racers, leaders, final: leg.final,
      out: stopped ? leg.out : [],
      remaining: stopped ? leg.keep : leg.racers.length,
    },
    eliminated,
    // Whoever actually crossed the line ranks above anyone who didn't, even if that reshuffles the
    // precomputed order -- it would look wrong to crown a car "winner" that never reached the
    // checkered line (a rare case now that TRACK_UNITS is comfortably reachable, but still possible
    // if everyone in the final has terrible luck). Ties within each group keep their original order.
    ...(() => {
      if (!raceOver) return { winner: null, podium: [] }
      const finished = leg.rank.filter(r => progress(r, leg.duration) >= 1)
      const notFinished = leg.rank.filter(r => progress(r, leg.duration) < 1)
      const podiumOrder = [...finished, ...notFinished].slice(0, 3).map(r => ({ name: r.name, platform: r.platform }))
      return { winner: podiumOrder[0], podium: podiumOrder }
    })(),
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
