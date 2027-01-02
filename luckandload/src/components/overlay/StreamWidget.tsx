'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowUp, BookOpen, Instagram, MessageSquare, Send, Trophy, Users, Zap } from 'lucide-react'
import type { LeaderboardEntry } from '@/lib/affilka'
import { hypeCarDrawEnd } from '@/lib/stream'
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

// Jan 2027: Hype's main promo is "Win a Car + $25K Leaderboard" (sponsored by Auto Devenzo),
// replacing Hype Holiday's cash drop. Only the mechanic confirmed on hypewina.vercel.app is a
// free draw ticket just for signing up -- the deposit bonus line comes straight off Hype's own
// promo graphic. Swap this again once Hype announces the next promo (see git history for the
// Hype Holiday and Rolex versions).
function CarDrawSlide() {
  const left = useCountdown(hypeCarDrawEnd())
  return (
    <div className="flex h-full items-center gap-2">
      <div className="min-w-0 flex-1">
        <Label className="bg-yellow-400/20 text-yellow-300">🚗 Sponsored by Auto Devenzo</Label>
        <p className="mt-3 text-[28px] font-black leading-none text-white">
          WIN A <span className="text-yellow-400">CAR</span>
        </p>
        <p className="mt-1 text-[19px] font-black leading-tight text-white">+ $25,000 LEADERBOARD</p>
        <ul className="mt-3 space-y-1 text-[14px] font-semibold text-slate-200">
          <li>🎟️ Free ticket just for signing up</li>
          <li>💰 100% first deposit match + 10 tickets</li>
        </ul>
        <p className="mt-3 text-[14px] font-bold text-slate-400">
          Live draw in{' '}
          <span className="text-white" suppressHydrationWarning>
            {left.days}d {left.hours}h {left.minutes}m
          </span>
        </p>
      </div>
      {/* Fixed width + object-top crop: shows the headline and car image, crops the fine print at
          the bottom (already covered by our own bullets to the left), so the image can run as
          big as the frame allows. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/casinos/hype-win-a-car-welcome-banner.png"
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
`

// Official marks and brand colours (source: simple-icons), not generic outline glyphs -- a
// coloured badge per platform reads as a real logo instead of a flat icon set.
const SOCIAL_ICONS = [
  {
    label: 'Twitch',
    bg: 'bg-[#9146FF]',
    fg: 'text-white',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
      </svg>
    ),
  },
  {
    label: 'Kick',
    bg: 'bg-[#53FC18]',
    fg: 'text-black',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z" />
      </svg>
    ),
  },
  {
    label: 'Discord',
    bg: 'bg-[#5865F2]',
    fg: 'text-white',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
      </svg>
    ),
  },
  {
    label: 'TikTok',
    bg: 'bg-black',
    fg: 'text-white',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    bg: 'bg-gradient-to-br from-[#FEDA75] via-[#D62976] to-[#4F5BD5]',
    fg: 'text-white',
    icon: <Instagram className="h-5 w-5" />,
  },
  {
    label: 'YouTube',
    bg: 'bg-[#FF0000]',
    fg: 'text-white',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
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
          className="absolute left-1/2 top-1/2 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl"
          style={{ animation: 'socials-glow 5s ease-in-out infinite' }}
        />
      </div>

      <div className="relative flex flex-col items-center">
        <Label className="bg-indigo-400/15 text-indigo-200">Follow along</Label>
        <p className="mt-3 text-[34px] font-black leading-none text-white">
          FIND US <span className="text-hype">EVERYWHERE</span>
        </p>
        <p className="mt-2 text-[16px] font-bold text-slate-400">@luckandloadtv</p>

        <div className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4">
          {SOCIAL_ICONS.map(s => (
            <div key={s.label} className="flex w-[90px] flex-col items-center gap-1.5">
              <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl shadow-lg', s.bg, s.fg)}>
                {s.icon}
              </span>
              <span className="text-[12px] font-bold text-white">{s.label}</span>
            </div>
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
    { node: <RoomSlide />, ms: ROOM_SLIDE_MS },
    { node: <LeaderboardSlide entries={entries} periodFrom={periodFrom} />, ms: SLIDE_MS },
    { node: <CarDrawSlide />, ms: SLIDE_MS },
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
