'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowUp, BookOpen, Instagram, MessageSquare, Send, Trophy, Users, Zap } from 'lucide-react'
import type { LeaderboardEntry } from '@/lib/affilka'
import { hypeTimeEnd } from '@/lib/stream'
import { cn, formatXP } from '@/lib/utils'
import { ScaledFrame } from '@/components/overlay/ScaledFrame'
import { CHRISTMAS_MODE } from '@/lib/season'

// Designed at 480x320 and scaled to whatever size OBS gives the browser source.
const WIDTH = 480
const HEIGHT = 320
const SLIDE_MS = 8_000
const ROOM_SLIDE_MS = 11_000 // The room explainer has more text to read
const REFRESH_MS = 5 * 60_000 // New leaderboard numbers every 5 minutes

const RANK_TONES = [
  { badge: 'bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)]', row: 'bg-yellow-400/[0.07]' },
  { badge: 'bg-slate-300 text-black', row: 'bg-slate-300/[0.05]' },
  { badge: 'bg-amber-600 text-black', row: 'bg-amber-600/[0.07]' },
]

function useCountdown(end: Date) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  const minutes = Math.max(0, Math.floor((end.getTime() - now) / 60_000))
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 }
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-block rounded-full px-3 py-1 text-[13px] font-black uppercase tracking-wider', className)}>
      {children}
    </span>
  )
}

function LeaderboardSlide({ entries, periodFrom }: { entries: LeaderboardEntry[]; periodFrom: string | null }) {
  const month = periodFrom
    ? new Date(`${periodFrom}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })
    : 'Monthly'
  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <Label className="flex items-center gap-1.5 bg-gradient-to-r from-[#f1e2a4]/25 to-[#d4b33a]/10 text-[#f6e8ae]">
          <Trophy size={13} strokeWidth={2.5} />
          {month} leaderboard
        </Label>
        <span className="rounded-full bg-hype/15 px-2.5 py-1 text-[14px] font-black text-hype">$1,000 prizes</span>
      </div>
      {entries.length > 0 ? (
        <ol className="flex flex-1 flex-col justify-between">
          {entries.map(entry => {
            const tone = RANK_TONES[entry.rank - 1]
            return (
              <li
                key={entry.rank}
                className={cn('flex items-center gap-3 rounded-lg px-3 py-1.5', tone?.row ?? 'bg-white/[0.04]')}
              >
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] font-black',
                    tone?.badge ?? 'bg-white/10 text-white'
                  )}
                >
                  {entry.rank}
                </span>
                <span className="min-w-0 flex-1 truncate text-[17px] font-bold text-white">{entry.username}</span>
                <span className="text-[14px] tabular-nums text-slate-400">{formatXP(entry.xpPoints)} XP</span>
                <span
                  className={cn(
                    'w-14 text-right text-[17px] font-black tabular-nums',
                    entry.prize ? 'text-hype' : 'text-slate-600'
                  )}
                >
                  {entry.prize ? `$${entry.prize}` : '–'}
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="flex flex-1 items-center text-[20px] font-bold text-white">
          Play under code LuckAndLoad to get on the board!
        </p>
      )}
    </div>
  )
}

// December only: Hype Time's prize is the Hype Holiday Cash Drop instead of the usual Rolex.
// Swap this back to the Rolex version (see git history) once Hype Holiday ends, unless Hype
// confirms the cash-drop format is staying.
function HypeTimeSlide() {
  const left = useCountdown(hypeTimeEnd())
  return (
    <div className="flex h-full items-center gap-2">
      <div className="min-w-0 flex-1">
        <Label className="bg-yellow-400/20 text-yellow-300">🎁 Hype Holiday</Label>
        <p className="mt-3 text-[28px] font-black leading-none text-white">
          WIN <span className="text-yellow-400">$50,000 CASH</span>
        </p>
        <p className="mt-1 text-[19px] font-black leading-tight text-white">+ $25,000 LEADERBOARD</p>
        <ul className="mt-3 space-y-1 text-[14px] font-semibold text-slate-200">
          <li>🎟️ 1,000 XP = 1 ticket</li>
          <li>⚡ 2x XP in multiplayer rooms</li>
        </ul>
        <p className="mt-3 text-[14px] font-bold text-slate-400">
          Ends in{' '}
          <span className="text-white" suppressHydrationWarning>
            {left.days}d {left.hours}h {left.minutes}m
          </span>
        </p>
      </div>
      {/* Fixed width + object-top crop: shows the headline and gift box, crops the fine print at
          the bottom (already covered by our own bullets to the left), so the image can run as
          big as the frame allows. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/casinos/hype-holiday-welcome-banner.png"
        alt=""
        className="h-[270px] w-[225px] shrink-0 rounded-2xl object-cover object-top"
      />
    </div>
  )
}

// Sits right under the room's player list on stream, so the arrow points up at the names.
function RoomSlide() {
  return (
    <div className="flex h-full flex-col items-center text-center">
      <ArrowUp size={34} strokeWidth={3} className="animate-bounce text-indigo-300" />
      <Label className="mt-1 flex items-center gap-1.5 bg-indigo-400/15 text-indigo-200">
        <Users size={14} strokeWidth={3} />
        Who are these players?
      </Label>
      <p className="mt-3 text-[30px] font-black leading-[1.05] text-white">
        THEY&apos;RE PLAYING{' '}
        <span className="bg-gradient-to-r from-indigo-300 to-hype bg-clip-text text-transparent">WITH US</span>. LIVE.
      </p>
      <p className="mt-3 text-[17px] font-semibold leading-snug text-slate-300">
        Everyone above is in our live multiplayer room. Join or leave between spins.
      </p>
      <p className="mt-auto flex items-center gap-2 text-[15px] font-black uppercase tracking-wider text-white">
        <span className="flex -space-x-2">
          {['bg-hype', 'bg-indigo-400', 'bg-yellow-400'].map(color => (
            <span key={color} className={cn('h-5 w-5 rounded-full border-2 border-[#12152f]', color)} />
          ))}
        </span>
        <ArrowRight size={16} strokeWidth={3} className="text-hype" />
        One room. Every spin shared.
      </p>
    </div>
  )
}

const JOIN_KEYFRAMES = `
@keyframes join-glow{0%,100%{opacity:.25;transform:translate(-50%,-50%) scale(.95)}50%{opacity:.45;transform:translate(-50%,-50%) scale(1.05)}}
@keyframes join-type{0%,8%{width:0}45%,100%{width:5ch}}
@keyframes join-caret{50%{opacity:0}}
@keyframes join-ring{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.5);opacity:0}}
`

function JoinSlide() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center text-center">
      <style>{JOIN_KEYFRAMES}</style>

      {/* Soft glow behind the chat box, edge to edge behind the slide */}
      <div className="pointer-events-none absolute -inset-x-5 -bottom-7 -top-5 overflow-hidden">
        <div
          className="absolute left-1/2 top-[55%] h-64 w-64 rounded-full bg-hype/30 blur-3xl"
          style={{ animation: 'join-glow 5s ease-in-out infinite' }}
        />
      </div>

      <div className="relative flex flex-col items-center">
        <Label className="flex items-center gap-2 bg-hype/15 text-hype">
          <span className="h-2 w-2 rounded-full bg-hype" />
          Multiplayer room
        </Label>

        <p className="mt-3 text-[38px] font-black leading-none text-white">
          JOIN THE <span className="text-hype">ACTION</span>
        </p>

        <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.2em] text-slate-400">Type in chat</p>
        <div className="mt-1.5 flex w-[300px] items-center gap-3 rounded-2xl border border-hype/40 bg-black/40 py-2.5 pl-4 pr-2.5 shadow-[0_0_24px_rgba(28,228,121,0.18)]">
          <MessageSquare size={20} className="shrink-0 text-slate-500" />
          <span className="flex flex-1 items-center">
            <span
              className="inline-block overflow-hidden whitespace-nowrap font-mono text-[34px] font-black leading-none text-hype"
              style={{ animation: 'join-type 3.2s steps(5) infinite' }}
            >
              !hype
            </span>
            <span
              className="ml-0.5 inline-block h-8 w-[3px] rounded bg-hype"
              style={{ animation: 'join-caret 0.8s steps(1) infinite' }}
            />
          </span>
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
            <span className="absolute inset-0 rounded-xl bg-hype" style={{ animation: 'join-ring 2.4s ease-out infinite' }} />
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-hype text-black">
              <Send size={18} strokeWidth={2.5} />
            </span>
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[14px] font-bold text-white">
            <Users size={15} className="text-indigo-300" />
            Play in our room
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-hype/30 bg-hype/10 px-3 py-1.5 text-[14px] font-bold text-hype">
            <Zap size={15} className="fill-hype" />
            2x XP on slots
          </span>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[14px] font-semibold text-slate-400">
          <BookOpen size={15} className="text-slate-500" />
          Claim the Hype.bet bonus: <span className="font-bold text-white">luckandloadtv.com/hype</span>
        </p>
      </div>
    </div>
  )
}

const SOCIALS_KEYFRAMES = `
@keyframes socials-glow{0%,100%{opacity:.25;transform:translate(-50%,-50%) scale(.95)}50%{opacity:.45;transform:translate(-50%,-50%) scale(1.05)}}
@keyframes socials-type{0%,8%{width:0}45%,100%{width:8ch}}
@keyframes socials-caret{50%{opacity:0}}
`

// Same icon glyphs as the footer/Hero's SOCIALS list -- kept inline here since this is a
// standalone overlay page with its own bundle.
const SOCIAL_ICONS = [
  {
    label: 'Twitch',
    color: 'border-purple-500/40 text-purple-300',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
      </svg>
    ),
  },
  {
    label: 'Kick',
    color: 'border-green-500/40 text-green-300',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M12 0C5.374 0 0 5.374 0 12s5.374 12 12 12 12-5.374 12-12S18.626 0 12 0zm-2 16.5v-9l7 4.5-7 4.5z" />
      </svg>
    ),
  },
  {
    label: 'Discord',
    color: 'border-indigo-500/40 text-indigo-300',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.033.056a19.906 19.906 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  {
    label: 'TikTok',
    color: 'border-pink-500/40 text-pink-300',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.84 4.84 0 0 1-1.01-.07z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    color: 'border-fuchsia-500/40 text-fuchsia-300',
    icon: <Instagram className="h-4 w-4" />,
  },
  {
    label: 'YouTube',
    color: 'border-red-500/40 text-red-300',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
]

function SocialsSlide() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center text-center">
      <style>{SOCIALS_KEYFRAMES}</style>

      <div className="pointer-events-none absolute -inset-x-5 -bottom-7 -top-5 overflow-hidden">
        <div
          className="absolute left-1/2 top-[55%] h-64 w-64 rounded-full bg-indigo-400/25 blur-3xl"
          style={{ animation: 'socials-glow 5s ease-in-out infinite' }}
        />
      </div>

      <div className="relative flex flex-col items-center">
        <Label className="flex items-center gap-2 bg-indigo-400/15 text-indigo-200">
          <span className="h-2 w-2 rounded-full bg-indigo-400" />
          Follow us everywhere
        </Label>

        <p className="mt-3 text-[36px] font-black leading-none text-white">
          ALL OUR <span className="text-hype">SOCIALS</span>
        </p>

        <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.2em] text-slate-400">Type in chat</p>
        <div className="mt-1.5 flex w-[300px] items-center gap-3 rounded-2xl border border-indigo-400/40 bg-black/40 py-2.5 pl-4 pr-2.5 shadow-[0_0_24px_rgba(129,140,248,0.18)]">
          <MessageSquare size={20} className="shrink-0 text-slate-500" />
          <span className="flex flex-1 items-center">
            <span
              className="inline-block overflow-hidden whitespace-nowrap font-mono text-[28px] font-black leading-none text-indigo-300"
              style={{ animation: 'socials-type 3.2s steps(8) infinite' }}
            >
              !socials
            </span>
            <span
              className="ml-0.5 inline-block h-8 w-[3px] rounded bg-indigo-300"
              style={{ animation: 'socials-caret 0.8s steps(1) infinite' }}
            />
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          {SOCIAL_ICONS.map(s => (
            <span
              key={s.label}
              className={cn('flex h-9 w-9 items-center justify-center rounded-full border bg-white/5', s.color)}
            >
              {s.icon}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export function StreamWidget({
  entries,
  periodFrom,
}: {
  entries: LeaderboardEntry[]
  periodFrom: string | null
}) {
  const router = useRouter()
  const [active, setActive] = useState(0)

  const slides: { node: React.ReactNode; ms: number }[] = [
    { node: <LeaderboardSlide entries={entries} periodFrom={periodFrom} />, ms: SLIDE_MS },
    { node: <HypeTimeSlide />, ms: SLIDE_MS },
    { node: <RoomSlide />, ms: ROOM_SLIDE_MS },
    { node: <JoinSlide />, ms: SLIDE_MS },
    { node: <SocialsSlide />, ms: SLIDE_MS },
  ]

  const current = active % slides.length
  const currentMs = slides[current].ms

  useEffect(() => {
    const timer = setTimeout(() => setActive(index => (index + 1) % slides.length), currentMs)
    return () => clearTimeout(timer)
  }, [active, currentMs, slides.length])

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), REFRESH_MS)
    return () => clearInterval(timer)
  }, [router])

  return (
    <ScaledFrame width={WIDTH} height={HEIGHT}>
      <style>{'@keyframes overlay-progress{from{width:0}to{width:100%}}'}</style>
      <div
        className={`relative h-full w-full overflow-hidden rounded-[22px] border-2 bg-gradient-to-br from-[#161a3a] to-[#0a0c1d] ${
          CHRISTMAS_MODE ? 'border-[#991a24]' : 'border-indigo-400/40'
        }`}
      >
        {CHRISTMAS_MODE && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-evenly">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="h-[7px] w-[8px] rounded-b-full bg-white/90" />
            ))}
          </div>
        )}
        {slides.map((slide, index) => (
          <div
            key={index}
            className={cn(
              'absolute inset-0 px-5 pb-7 pt-5 transition-opacity duration-700',
              index === current ? 'opacity-100' : 'opacity-0'
            )}
          >
            {slide.node}
          </div>
        ))}
        <div className="absolute inset-x-5 bottom-3 flex gap-1.5">
          {slides.map((_, index) => (
            <div key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              {index === current && (
                <div
                  key={`${current}-${active}`}
                  className="h-full rounded-full bg-hype"
                  style={{ animation: `overlay-progress ${currentMs}ms linear forwards` }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </ScaledFrame>
  )
}
