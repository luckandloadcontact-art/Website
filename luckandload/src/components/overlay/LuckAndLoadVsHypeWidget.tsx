'use client'

import { useEffect, useState } from 'react'
import { Crown } from 'lucide-react'
import { ScaledFrame } from '@/components/overlay/ScaledFrame'
import type { LvhScore, LvhWinner } from '@/lib/luckandloadVsHype'

const WIDTH = 760
const HEIGHT = 220
// A new result added in admin shows up on stream within this time.
const REFRESH_MS = 15_000

// Hexagonal score-box shape, cut on the left/right points -- matches the "Profit Stream Battle"
// reference banner's score panels.
const HEX = 'polygon(12% 0, 88% 0, 100% 50%, 88% 100%, 12% 100%, 0 50%)'

type Tone = 'teal' | 'hype'

const TONES: Record<Tone, { edge: string; glow: string; number: string }> = {
  teal: {
    edge: 'from-[#f1e2a4] via-[#2dd4d4] to-[#0d6e6e]',
    glow: 'shadow-[0_0_30px_rgba(45,212,212,0.4)]',
    number: 'bg-gradient-to-b from-white via-[#a5f3f3] to-[#2dd4d4] bg-clip-text text-transparent',
  },
  hype: {
    edge: 'from-[#f1e2a4] via-hype to-[#0c5c2c]',
    glow: 'shadow-[0_0_30px_rgba(28,228,121,0.4)]',
    number: 'bg-gradient-to-b from-white via-[#8ff5bb] to-hype bg-clip-text text-transparent',
  },
}

// A Christmas-themed "LuckAndLoad vs Hype" battle score, styled after our "Profit Stream Battle"
// banner (logo badges either side, hexagonal score panels, crown ribbon on top). Admins/mods add
// one result per round in the admin panel (tab "LL vs Hype"), and this picks it up within
// REFRESH_MS. Built for December -- restyle or retire after the season if it doesn't get reused.
export function LuckAndLoadVsHypeWidget() {
  const [score, setScore] = useState<LvhScore | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/luckandload-vs-hype', { cache: 'no-store' })
        if (res.ok && !cancelled) setScore(await res.json())
      } catch {
        // Keep showing the last score we had.
      }
    }
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  const us = score?.luckandload ?? 0
  const hype = score?.hype ?? 0
  const leader: LvhWinner | null = us > hype ? 'luckandload' : hype > us ? 'hype' : null

  return (
    <ScaledFrame width={WIDTH} height={HEIGHT}>
      <style>{`
        @keyframes lvh-pop { 0% { transform: scale(1.4) } 100% { transform: scale(1) } }
        @keyframes lvh-snow { 0% { top: -8%; opacity: 0 } 12% { opacity: .9 } 88% { opacity: .9 } 100% { top: 104%; opacity: 0 } }
        @keyframes lvh-vs-pulse { 0%, 100% { filter: drop-shadow(0 0 10px rgba(212,179,58,0.55)) } 50% { filter: drop-shadow(0 0 20px rgba(212,179,58,0.9)) } }
      `}</style>
      <div className="relative h-full w-full overflow-hidden rounded-[26px] border-[3px] border-[#991a24] bg-[#070a14] shadow-[0_0_30px_rgba(0,0,0,0.6)]">
        {/* To-tone glød, blå/teal til venstre og grønn til høyre -- som i referansebildet */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0d3b40]/80 via-[#0a2a30]/40 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#0a3a1f]/80 via-[#082a16]/40 to-transparent" />

        {/* Snø inni widgeten */}
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="pointer-events-none absolute h-[4px] w-[4px] rounded-full bg-white"
            style={{ left: `${(i * 57) % 100}%`, animation: `lvh-snow ${7 + (i % 5)}s linear ${i * 0.4}s infinite` }}
          />
        ))}

        {/* Snø-kant øverst */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-evenly">
          {Array.from({ length: 22 }).map((_, i) => (
            <span key={i} className="h-[7px] w-[8px] rounded-b-full bg-white/90" />
          ))}
        </div>

        {/* Krone-ribbon øverst i midten */}
        <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-md bg-gradient-to-r from-[#991a24] via-[#f1e2a4] to-green-400 p-[2px] shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-2 whitespace-nowrap rounded-[6px] bg-gradient-to-b from-[#2a2410] to-[#120e03] px-5 py-1">
            <Crown size={16} strokeWidth={2.5} className="text-[#f1e2a4]" />
            <span className="text-[17px] font-black uppercase italic tracking-[0.06em] text-[#f6e8ae] [text-shadow:0_1px_0_#000,0_0_10px_rgba(0,0,0,0.9)]">
              🎄 Profit Stream Battle 🎄
            </span>
            <Crown size={16} strokeWidth={2.5} className="text-[#f1e2a4]" />
          </div>
        </div>

        <div className="flex h-full items-center justify-between gap-3 px-6 pt-8">
          {/* LuckAndLoad logo */}
          <div className="flex h-[92px] w-[130px] shrink-0 items-center justify-center rounded-2xl border-2 border-[#2dd4d4]/50 bg-[#04161a]/70 p-2 shadow-[0_0_16px_rgba(45,212,212,0.3)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-transparent.png" alt="LuckAndLoad" className="h-full w-full object-contain" />
          </div>

          <HexScore value={us} leading={leader === 'luckandload'} tone="teal" />

          <span
            className="shrink-0 text-[48px] font-black italic leading-none text-[#f1e2a4]"
            style={{ animation: 'lvh-vs-pulse 2.4s ease-in-out infinite' }}
          >
            VS
          </span>

          <HexScore value={hype} leading={leader === 'hype'} tone="hype" />

          {/* Hype logo */}
          <div className="h-[86px] w-[86px] shrink-0 overflow-hidden rounded-2xl shadow-[0_0_16px_rgba(28,228,121,0.4)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/casinos/hype-bet.png" alt="Hype.bet" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </ScaledFrame>
  )
}

function HexScore({ value, leading, tone }: { value: number; leading: boolean; tone: Tone }) {
  return (
    <div className="relative flex shrink-0 flex-col items-center">
      {leading && (
        <Crown
          size={20}
          className={`absolute -top-[22px] left-1/2 z-10 -translate-x-1/2 ${
            tone === 'teal' ? 'text-[#2dd4d4]' : 'text-hype'
          } [filter:drop-shadow(0_0_4px_rgba(0,0,0,0.9))]`}
        />
      )}
      {/* Ytre lag = farget kant, klippet til sekskant */}
      <div className={`h-[86px] w-[108px] bg-gradient-to-b p-[3px] ${TONES[tone].edge} ${TONES[tone].glow}`} style={{ clipPath: HEX }}>
        {/* Indre lag = mørk bakgrunn, litt mindre, samme sekskant-form */}
        <div
          className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#0b1a22] to-[#040a0e]"
          style={{ clipPath: HEX }}
        >
          <span
            key={value}
            className={`text-[42px] font-black leading-none tabular-nums ${TONES[tone].number}`}
            style={{ animation: 'lvh-pop 0.5s ease-out' }}
          >
            {value}
          </span>
        </div>
      </div>
    </div>
  )
}
