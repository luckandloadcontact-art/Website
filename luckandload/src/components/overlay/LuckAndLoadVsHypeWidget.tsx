'use client'

import { useEffect, useState } from 'react'
import { Crown } from 'lucide-react'
import { ScaledFrame } from '@/components/overlay/ScaledFrame'
import type { LvhScore, LvhWinner } from '@/lib/luckandloadVsHype'

const WIDTH = 520
const HEIGHT = 150
// A new result added in admin shows up on stream within this time.
const REFRESH_MS = 15_000

type Tone = 'teal' | 'hype'

const TONES: Record<Tone, { box: string; label: string; crown: string; number: string }> = {
  teal: {
    box: 'border-[#2dd4d4] bg-gradient-to-b from-[#0d3b40] to-[#04161a] shadow-[0_0_14px_rgba(45,212,212,0.45),inset_0_0_12px_rgba(45,212,212,0.2)]',
    label: 'text-[#a5f3f3]',
    crown: 'text-[#2dd4d4]',
    number: 'bg-gradient-to-b from-white via-[#a5f3f3] to-[#2dd4d4] bg-clip-text text-transparent',
  },
  hype: {
    box: 'border-hype bg-gradient-to-b from-[#0a3a1f] to-[#041a0c] shadow-[0_0_14px_rgba(28,228,121,0.45),inset_0_0_12px_rgba(28,228,121,0.2)]',
    label: 'text-hype',
    crown: 'text-hype',
    number: 'bg-gradient-to-b from-white via-[#8ff5bb] to-hype bg-clip-text text-transparent',
  },
}

// A Christmas-themed "LuckAndLoad vs Hype" battle score, in the same spirit as the Chat vs
// LuckAndLoad widget: admins/mods add one result per round in the admin panel (tab "LL vs Hype"),
// and this picks it up within REFRESH_MS. Built for December -- restyle or retire after the
// season if it doesn't get reused.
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
        @keyframes lvh-snow { 0% { top: -8%; opacity: 0 } 12% { opacity: .85 } 88% { opacity: .85 } 100% { top: 104%; opacity: 0 } }
      `}</style>
      <div className="relative h-full w-full overflow-hidden rounded-[22px] border-[3px] border-[#d4b33a] bg-gradient-to-b from-[#4a0b0b] via-[#1c0d0d] to-[#0b3d1f] shadow-[0_0_26px_rgba(212,179,58,0.35)]">
        {/* Snø inni widgeten */}
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-[4px] w-[4px] rounded-full bg-white"
            style={{ left: `${(i * 61) % 100}%`, animation: `lvh-snow ${7 + (i % 5)}s linear ${i * 0.45}s infinite` }}
          />
        ))}

        {/* Snø-kant øverst */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-evenly">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="h-[7px] w-[8px] rounded-b-full bg-white/90" />
          ))}
        </div>

        {/* Ribbon */}
        <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-md bg-gradient-to-r from-red-400 via-white to-green-400 p-[1.5px] shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-1.5 whitespace-nowrap rounded-[5px] bg-gradient-to-b from-[#0e5a5c] to-[#03242a] px-4 py-[2px]">
            <span className="text-[13px]">🎄</span>
            <span className="text-[14px] font-black uppercase tracking-[0.08em] text-[#fbe7a1] [text-shadow:0_1px_0_#000,1px_0_0_#000,-1px_0_0_#000,0_-1px_0_#000,0_0_8px_rgba(0,0,0,0.9)]">
              Profit Stream Battle
            </span>
            <span className="text-[13px]">🎄</span>
          </div>
        </div>

        <div className="flex h-full items-center justify-center gap-6 px-6 pt-6">
          <TeamBox label="LuckAndLoad" value={us} leading={leader === 'luckandload'} tone="teal" />
          <span className="text-[34px] font-black italic leading-none text-[#fbe7a1] [filter:drop-shadow(0_2px_0_rgba(0,0,0,0.8))_drop-shadow(0_0_10px_rgba(212,179,58,0.45))]">
            VS
          </span>
          <TeamBox label="Hype" value={hype} leading={leader === 'hype'} tone="hype" />
        </div>
      </div>
    </ScaledFrame>
  )
}

function TeamBox({ label, value, leading, tone }: { label: string; value: number; leading: boolean; tone: Tone }) {
  return (
    <div className="relative flex shrink-0 flex-col items-center gap-2">
      {leading && (
        <Crown
          size={20}
          className={`absolute -top-[22px] left-1/2 -translate-x-1/2 ${TONES[tone].crown} [filter:drop-shadow(0_0_4px_rgba(0,0,0,0.9))]`}
        />
      )}
      <div className={`flex h-[72px] w-[84px] items-center justify-center rounded-xl border-2 ${TONES[tone].box}`}>
        <span
          key={value}
          className={`text-[46px] font-black leading-none tabular-nums ${TONES[tone].number}`}
          style={{ animation: 'lvh-pop 0.5s ease-out' }}
        >
          {value}
        </span>
      </div>
      <span className={`text-[12px] font-black uppercase tracking-wider ${TONES[tone].label}`}>{label}</span>
    </div>
  )
}
