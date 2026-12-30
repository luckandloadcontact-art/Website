'use client'

import { useEffect, useRef, useState } from 'react'
import {
  DANGER_COLOR, GAMES, LAST_WINNER_COLOR, PLATFORM_COLORS, deriveRace,
  type JoinedPlayer, type Platform, type RacerFrame, type StreamRacesState,
} from '@/lib/streamRaces'

const WIDTH = 1280
const HEIGHT = 720
const TRACK = { x: 68, y: 143, w: 1144, h: 475 }

// Gold instead of the usual platform color for whoever won the last race -- a little rotating
// bragging-rights flourish that follows them through the lobby, countdown and the race itself.
// Falls back to the normal color for everyone else (and once there's no last winner at all, e.g.
// before the first race has run).
function isLastWinner(name: string, platform: Platform, lastWinner?: JoinedPlayer | null) {
  return !!lastWinner && lastWinner.platform === platform && lastWinner.name.toLowerCase() === name.toLowerCase()
}
function nameColor(name: string, platform: Platform, lastWinner?: JoinedPlayer | null) {
  return isLastWinner(name, platform, lastWinner) ? LAST_WINNER_COLOR : PLATFORM_COLORS[platform]
}

// The actual race view: canvas animation + HUD text. Shared by the OBS overlay
// (/overlay/stream-races, wrapped in ScaledFrame for a browser source) and the admin tab, which
// Kristian/Simon capture directly as a browser window/tab on stream instead of adding a second
// OBS source. Takes the already-polled state as a prop -- it only owns the animation loop
// (deriveRace is a pure function of elapsed time, so this redraws every frame between polls).
export function StreamRacesStage({
  state, offsetMs = 0, className, lastWinner = null,
}: { state: StreamRacesState; offsetMs?: number; className?: string; lastWinner?: JoinedPlayer | null }) {
  const stateRef = useRef(state)
  stateRef.current = state
  const lastWinnerRef = useRef(lastWinner)
  lastWinnerRef.current = lastWinner
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // The setter is called every animation frame purely to force a re-render for the HUD text below
  // (the canvas itself is drawn imperatively in paint(), independent of React's render cycle).
  const [, setTick] = useState(0)

  useEffect(() => {
    let raf = 0
    const draw = () => {
      paint(canvasRef.current, stateRef.current, Date.now() + offsetMs, lastWinnerRef.current)
      setTick(t => (t + 1) % 1_000_000)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [offsetMs])

  const derived = deriveRace(state, Date.now() + offsetMs)
  const game = GAMES[state.game]
  const countdownSec = state.lockAt ? Math.max(0, Math.ceil((Date.parse(state.lockAt) - (Date.now() + offsetMs)) / 1000)) : 0
  const countdownLabel = `${Math.floor(countdownSec / 60)}:${String(countdownSec % 60).padStart(2, '0')}`

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-surface-950 ${className ?? ''}`}>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="absolute inset-0 h-full w-full" />

      {derived.displayPhase !== 'running' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-surface-950/10 via-surface-950/70 to-surface-950/10 px-10 text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-brand-400">{game.title}</p>
          {derived.displayPhase === 'idle' && (
            <h1 className="text-4xl font-black text-white">Stream Races</h1>
          )}
          {derived.displayPhase === 'open' && (
            <>
              <h1 className="text-5xl font-black text-hype">
                Type &quot;{state.keyword}&quot; to join!
              </h1>
              <p className="text-xl font-bold text-white">{state.players.length} joined</p>
              {state.players.length > 0 && (
                <p className="flex max-w-4xl flex-wrap justify-center gap-x-3 gap-y-1 text-sm">
                  {state.players.map(({ name, platform }) => (
                    <span
                      key={name}
                      className={isLastWinner(name, platform, lastWinner) ? 'font-black animate-winner-glow' : ''}
                      style={{ color: nameColor(name, platform, lastWinner) }}
                    >
                      {name}
                    </span>
                  ))}
                </p>
              )}
            </>
          )}
          {derived.displayPhase === 'countdown' && (
            <>
              <h1 className="text-5xl font-black text-hype">Race starts in {countdownLabel}</h1>
              <p className="text-xl font-bold text-white">{state.players.length} racers</p>
              {state.players.length > 0 && (
                <p className="flex max-w-4xl flex-wrap justify-center gap-x-3 gap-y-1 text-sm">
                  {state.players.map(({ name, platform }) => (
                    <span
                      key={name}
                      className={isLastWinner(name, platform, lastWinner) ? 'font-black animate-winner-glow' : ''}
                      style={{ color: nameColor(name, platform, lastWinner) }}
                    >
                      {name}
                    </span>
                  ))}
                </p>
              )}
            </>
          )}
          {derived.displayPhase === 'winner' && derived.winner && (
            <>
              <p className="text-sm font-bold uppercase tracking-widest text-gold-400">First across the line</p>
              <h1
                className="text-7xl font-black [text-shadow:0_0_30px_rgba(28,228,121,0.45)]"
                style={{ color: PLATFORM_COLORS[derived.winner.platform] }}
              >
                {derived.winner.name}
              </h1>
              {derived.podium.length > 1 && (
                <p className="mt-1 flex gap-4 text-lg font-bold">
                  {derived.podium.slice(1).map((p, i) => (
                    <span key={p.name} style={{ color: PLATFORM_COLORS[p.platform] }}>
                      {i + 2}. {p.name}
                    </span>
                  ))}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {derived.displayPhase === 'running' && derived.race && (
        <div className="pointer-events-none absolute inset-x-[3%] top-[3.2%] flex items-center justify-between gap-3">
          <div className="font-black text-white">
            <small className="block text-[11px] uppercase tracking-[0.14em] text-brand-400">
              {derived.race.final ? 'Final stretch' : `Stage ${derived.race.index + 1} of 3`}
            </small>
            <span className="text-xl">
              {derived.race.stopped ? `Checkpoint · ${derived.race.remaining} advance` : game.stages[derived.race.index]}
            </span>
          </div>
          <ol className="flex gap-1.5">
            {derived.race.leaders.map((leader, i) => (
              <li
                key={leader.name}
                className={`truncate rounded-md border px-2 py-1 text-sm font-bold ${
                  i === 0 ? 'border-gold-400' : 'border-white/30 bg-surface-950/80'
                }`}
                style={{ color: i === 0 ? undefined : nameColor(leader.name, leader.platform, lastWinner) }}
              >
                {i + 1}. <span className={i === 0 ? 'text-gold-400' : ''}>{leader.name}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {derived.displayPhase === 'running' && derived.race?.stopped && (
        <div className="absolute inset-x-[8%] top-1/2 max-h-[80%] -translate-y-1/2 overflow-auto rounded-2xl border border-red-500/50 bg-surface-950/95 px-6 py-4 text-center shadow-[0_0_40px_rgba(255,59,74,0.25)]">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-red-400">Eliminated</p>
          <p className="mt-1.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-2xl font-black" style={{ color: DANGER_COLOR }}>
            {derived.race.out.length > 0 ? derived.race.out.map(name => <span key={name}>{name}</span>) : '—'}
          </p>
        </div>
      )}

      {state.serverSeedHash && derived.displayPhase !== 'idle' && (
        <p className="pointer-events-none absolute inset-x-2 bottom-1 truncate font-mono text-[9px] text-slate-600">
          Provably fair · seed hash {state.serverSeedHash}
          {state.serverSeed && ` · seed ${state.serverSeed}`}
          {state.clientSeed && ` · client ${state.clientSeed}`}
        </p>
      )}
    </div>
  )
}

function paint(canvas: HTMLCanvasElement | null, state: StreamRacesState, now: number, lastWinner?: JoinedPlayer | null) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const cargo = state.game === 'cargo'
  const derived = deriveRace(state, now)
  backdrop(ctx, cargo, derived.race?.index)
  if (derived.race) drawRacers(ctx, derived.race.racers, cargo, new Set(derived.race.leaders.map(l => l.name)), lastWinner)
}

function backdrop(ctx: CanvasRenderingContext2D, cargo: boolean, leg?: number) {
  const { x, y, w, h } = TRACK
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  sky.addColorStop(0, cargo ? '#241a10' : '#0b1b2e')
  sky.addColorStop(1, cargo ? '#120d09' : '#050e1c')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  for (let i = 0; i < 18; i++) {
    const left = i * 75 - 18
    if (cargo) {
      ctx.fillStyle = i % 2 ? '#5c4228' : '#45311f'
      ctx.fillRect(left, 105, 48, 24)
      ctx.fillRect(left + 16, 631, 45, 34)
      ctx.fillStyle = '#d4b33a55'
      ctx.fillRect(left + 4, 107, 39, 3)
    } else {
      const height = 22 + ((i * 17) % 38)
      ctx.fillStyle = i % 2 ? '#132236' : '#1b2d45'
      ctx.fillRect(left, 132 - height, 55, height)
      ctx.fillStyle = i % 3 ? '#2dd4d477' : '#d4b33a99'
      ctx.fillRect(left + 11, 122 - height / 2, 5, 3)
      ctx.fillRect(left + 28, 122 - height / 2, 5, 3)
      ctx.fillStyle = '#667b9a63'
      ctx.fillRect(left, 632, 42, 3)
    }
  }

  ctx.fillStyle = cargo ? '#241f1a' : leg === 1 ? '#152538' : '#122032'
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = cargo ? '#d4b33a' : '#2dd4d4'
  ctx.lineWidth = 2
  ctx.strokeRect(x, y, w, h)
  ctx.lineWidth = 1

  const end = x + w - 53
  for (let row = 0; row < 36; row++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#182127' : '#eef3ee'
      ctx.fillRect(end + col * 9, y + (row * h) / 36, 9, h / 36)
    }
  }
}

function drawRacers(ctx: CanvasRenderingContext2D, racers: RacerFrame[], cargo: boolean, top: Set<string>, lastWinner?: JoinedPlayer | null) {
  const { x, y, w, h } = TRACK
  const lanes = racers.length
  if (lanes === 0) return
  const height = h / lanes

  if (lanes <= 26) {
    ctx.setLineDash([18, 16])
    ctx.strokeStyle = cargo ? '#d4b33a66' : '#2dd4d455'
    ctx.beginPath()
    for (let i = 1; i < lanes; i++) {
      ctx.moveTo(x, y + i * height)
      ctx.lineTo(x + w, y + i * height)
    }
    ctx.stroke()
    ctx.setLineDash([])
  }

  for (const racer of racers) {
    const position = x + 41 + racer.progress * (w - 82)
    const lane = y + (racer.lane + 0.56) * height
    const size = Math.min(1.3, Math.max(0.16, height / 43))
    const atRisk = racer.danger && !racer.out
    if (atRisk) {
      ctx.save()
      ctx.strokeStyle = DANGER_COLOR
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(position, lane, Math.max(16, 20 * size), 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }
    vehicle(ctx, position, lane, size, racer.color, cargo, racer.delayed, racer.out)
    if (height >= 19 || top.has(racer.name)) {
      const name = racer.name.length > 19 ? racer.name.slice(0, 17) + '…' : racer.name
      const f = Math.max(11, Math.min(19, height * 0.29))
      const font = `750 ${f}px Inter, system-ui, sans-serif`
      ctx.font = font
      const dot = f * 0.55
      const tw = ctx.measureText(name).width + dot + 14
      const left = Math.min(x + w - tw - 3, Math.max(x + 3, position - tw / 2))
      const baseline = lane - Math.max(9, 12 * size)
      ctx.fillStyle = '#0b1223e8'
      ctx.fillRect(left, baseline - f, tw, f + 3)
      // Small platform-colored dot, same badge idea as the admin player list (red when out/at risk,
      // gold when this racer won the last race).
      const racerColor = racer.out || atRisk ? DANGER_COLOR : nameColor(racer.name, racer.platform, lastWinner)
      ctx.beginPath()
      ctx.arc(left + 7, baseline - f / 2 - 1, dot / 2, 0, Math.PI * 2)
      ctx.fillStyle = racerColor
      ctx.fill()
      ctx.textAlign = 'left'
      ctx.fillStyle = racerColor
      ctx.fillText(name, left + dot + 11, baseline - 2)
    }
  }
}

function vehicle(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, color: string, cargo: boolean, delayed: boolean, out: boolean) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.globalAlpha = out ? 0.55 : 1
  ctx.fillStyle = '#0b101a80'
  ctx.fillRect(-24, 5, 52, 10)
  ctx.fillStyle = '#111521'
  ctx.fillRect(-16, -12, 10, 24)
  ctx.fillRect(10, -12, 10, 24)
  ctx.fillStyle = color
  if (cargo) {
    ctx.fillRect(-18, -8, 32, 16)
    ctx.fillStyle = '#18202b'
    ctx.fillRect(-2, -8, 9, 16)
    ctx.fillRect(12, -8, 4, 16)
    ctx.fillRect(14, -6, 16, 3)
    ctx.fillRect(14, 3, 16, 3)
    ctx.fillStyle = '#dc9e50'
    ctx.fillRect(delayed ? 35 : 23, delayed ? 10 : -7, 13, 14)
    ctx.strokeStyle = '#825b34'
    ctx.strokeRect(delayed ? 35 : 23, delayed ? 10 : -7, 13, 14)
  } else {
    ctx.beginPath()
    ctx.moveTo(-24, -7)
    ctx.lineTo(17, -9)
    ctx.lineTo(27, -5)
    ctx.lineTo(27, 5)
    ctx.lineTo(17, 9)
    ctx.lineTo(-24, 7)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#182338'
    ctx.fillRect(-5, -7, 13, 14)
    ctx.fillStyle = '#faffdb'
    ctx.fillRect(23, -5, 5, 3)
    ctx.fillRect(23, 2, 5, 3)
    ctx.fillStyle = '#ff5967'
    ctx.fillRect(-24, -6, 3, 3)
    ctx.fillRect(-24, 3, 3, 3)
    if (delayed) {
      ctx.fillStyle = '#ffab56'
      ctx.fillRect(39, -10, 5, 20)
      ctx.fillRect(36, -9, 12, 4)
    }
  }
  ctx.restore()
}
