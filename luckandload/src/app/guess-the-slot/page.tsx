'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import { Check, ChevronLeft, ChevronRight, Search, Share2, Sparkles } from 'lucide-react'
import { WHEEL_GAMES } from '@/lib/slotWheel'
import { BlackjackCountdown } from '@/components/blackjack/BlackjackCountdown'

interface PuzzleState {
  date: string
  isToday: boolean
  canGoPrevious: boolean
  canGoNext: boolean
  puzzleNumber: number
  imageUrl: string
  attemptsUsed: number
  maxAttempts: number
  guesses: string[]
  solved: boolean
  pointsAwarded: number
  zoomLevel: number
  answer: { name: string; provider: string } | null
  // Not signed in: today's puzzle only, no loads. Guesses are kept in a signed token.
  guest?: boolean
}

// Where a guest's progress on today's puzzle is kept (a signed token from the server).
const GUEST_TOKEN_KEY = 'guess-the-slot-guest-token'

function readGuestToken() {
  try {
    return localStorage.getItem(GUEST_TOKEN_KEY)
  } catch {
    return null
  }
}

function saveGuestToken(token: string) {
  try {
    localStorage.setItem(GUEST_TOKEN_KEY, token)
  } catch {
    // Private mode or blocked storage: progress just isn't remembered after a reload.
  }
}

export default function GuessTheSlotPage() {
  const { status } = useSession()
  const [state, setState] = useState<PuzzleState | null>(null)
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [shake, setShake] = useState(false)
  const blurTimeout = useRef<ReturnType<typeof setTimeout>>()

  const fetchState = useCallback(async (date?: string) => {
    const params = new URLSearchParams()
    if (date) params.set('date', date)
    if (status === 'unauthenticated') {
      const token = readGuestToken()
      if (token) params.set('g', token)
    }
    const query = params.toString()
    const res = await fetch(query ? `/api/puzzle?${query}` : '/api/puzzle')
    if (!res.ok) return
    setState(await res.json())
  }, [status])

  useEffect(() => {
    if (status === 'authenticated' || status === 'unauthenticated') fetchState()
  }, [status, fetchState])

  const gameOver = !!state && (state.solved || state.attemptsUsed >= state.maxAttempts)

  const suggestions = state && !gameOver && query.trim().length > 0
    ? WHEEL_GAMES.filter(g =>
        g.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        !state.guesses.includes(g.name)
      ).slice(0, 6)
    : []

  async function submitGuess(name: string) {
    if (!state || submitting || gameOver) return
    setSubmitting(true)
    setShowDropdown(false)
    try {
      const res = state.guest
        ? await fetch('/api/puzzle/guest-guess', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ guess: name, token: readGuestToken() }),
          })
        : await fetch('/api/puzzle/guess', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: state.date, guess: name }),
          })
      if (!res.ok) return
      const data = await res.json()
      if (state.guest && data.token) saveGuestToken(data.token)
      setState(prev => prev ? { ...prev, ...data } : prev)
      setQuery('')
      if (!data.correct) {
        setShake(true)
        setTimeout(() => setShake(false), 400)
      }
    } finally {
      setSubmitting(false)
    }
  }

  function exactMatch() {
    if (!state) return undefined
    const normalized = query.trim().toLowerCase()
    return WHEEL_GAMES.find(g => g.name.toLowerCase() === normalized && !state.guesses.includes(g.name))
  }

  // Det markerte forslaget i nedtrekkslisten (øverste som standard) -- Enter/Guess-knappen
  // bruker dette fremfor et eksakt tekst-treff når lista faktisk er åpen og har treff. Fyller
  // bevisst IKKE inn teksten i feltet selv -- bare markeringen i lista, slik at filtreringen
  // fortsatt styres av det brukeren faktisk har skrevet (f.eks. "juicy" skal fortsatt bare
  // matche "Juicy Fruits" i lista, uten at feltet selv blir overskrevet).
  const highlighted = showDropdown && suggestions.length > 0
    ? suggestions[Math.min(highlightedIndex, suggestions.length - 1)]
    : undefined

  function handleGuessClick() {
    const match = highlighted ?? exactMatch()
    if (match) submitGuess(match.name)
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setShowDropdown(true)
      setHighlightedIndex(i => Math.min(i + 1, Math.max(suggestions.length - 1, 0)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      handleGuessClick()
    } else if (e.key === 'Escape') {
      setShowDropdown(false)
    }
  }

  // The heading is part of the loading state too, so it's in the HTML the server sends.
  // Everyone can play today's puzzle; signing in adds loads and past puzzles.
  if (status === 'loading' || !state) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
        <h1 className="text-3xl font-bold text-white">🎰 Guess the Slot</h1>
        <div className="h-6 w-6 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </main>
    )
  }

  const hasExactMatch = !!highlighted || !!exactMatch()

  return (
    <div className="pt-16 pb-8 sm:pt-24">
      {/* Header */}
      <div className="border-b border-white/5 bg-gradient-to-b from-surface-900 to-surface-950">
        <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-400">
            <Sparkles size={13} /> Daily Puzzle
          </div>
          <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">Guess the Slot</h1>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Each wrong guess zooms the cover art out a little more.
          </p>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            New puzzle every day at 18:00 Norwegian time · <BlackjackCountdown label="next in" />
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Curious whether{' '}
            <Link href="/guides/does-rtp-matter" className="text-brand-400 underline underline-offset-2 hover:text-brand-300">
              RTP actually matters
            </Link>{' '}
            for games like these?
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-10 space-y-5">

        {/* Guests: what signing in adds */}
        {state.guest && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-brand-500/30 bg-brand-500/5 px-4 py-3 text-center sm:flex-row sm:text-left">
            <p className="flex-1 text-sm leading-5 text-slate-300">
              <span className="font-semibold text-white">Playing as a guest.</span> Sign in with Discord to earn loads
              and play past puzzles.
            </p>
            <button
              type="button"
              onClick={() => signIn('discord')}
              className="shrink-0 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
            >
              Sign in with Discord
            </button>
          </div>
        )}

        {/* Date nav */}
        <div className="flex items-center justify-between rounded-xl border border-white/8 bg-surface-800 px-3 py-2.5">
          <button
            onClick={() => state.canGoPrevious && fetchState(shiftDate(state.date, -1))}
            disabled={!state.canGoPrevious}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="text-sm font-semibold text-white">
            Puzzle #{state.puzzleNumber}
            {state.isToday && (
              <span className="ml-2 rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-400">
                Today
              </span>
            )}
          </div>
          <button
            onClick={() => state.canGoNext && fetchState(shiftDate(state.date, 1))}
            disabled={!state.canGoNext}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {!state.isToday && (
          <p className="text-center text-xs text-slate-500">
            Practice mode — past puzzles don't award loads.
          </p>
        )}

        {/* Image -- rendret server-side (crop/blur/gråtone bakt inn i selve bildedataene, ikke
            CSS), slik at "Lagre bilde"/Del/Live Text på mobil ikke kan avsløre svaret. */}
        <div className={`relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-surface-800 shadow-xl ${shake ? 'animate-shake' : ''}`}>
          <img
            src={state.imageUrl}
            alt={gameOver ? (state.answer?.name ?? 'Slot cover') : 'Mystery slot'}
            className="w-full h-auto"
          />
        </div>

        {/* Attempt dots */}
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: state.maxAttempts }).map((_, i) => {
            const used = i < state.attemptsUsed
            const isCurrent = i === state.attemptsUsed && !gameOver
            return (
              <div
                key={i}
                className={`h-2.5 w-2.5 rounded-full transition-colors ${
                  used ? (state.solved && i === state.attemptsUsed - 1 ? 'bg-green-400' : 'bg-red-400/70')
                    : isCurrent ? 'bg-brand-400 ring-2 ring-brand-400/30'
                    : 'bg-surface-600'
                }`}
              />
            )
          })}
        </div>

        {/* Result banner */}
        {gameOver && (
          <div className={`rounded-xl border p-4 text-center ${
            state.solved ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'
          }`}>
            <p className={`font-bold ${state.solved ? 'text-green-300' : 'text-red-300'}`}>
              {state.solved ? '🎉 Solved!' : '😔 Out of guesses'}
            </p>
            {state.answer ? (
              <p className="mt-1 text-sm text-white">
                {state.answer.name} <span className="text-slate-400">· {state.answer.provider}</span>
              </p>
            ) : (
              // Guests who run out don't see the answer, so guest play can't be used to farm loads.
              <p className="mt-1 text-sm text-slate-300">Sign in with Discord to see the answer.</p>
            )}
            {state.solved && state.isToday && state.pointsAwarded > 0 && (
              <p className="mt-1 text-xs font-semibold text-brand-400">+{state.pointsAwarded} loads</p>
            )}
            {state.guest && (
              <p className="mt-1 text-xs text-slate-400">
                Signed-in players earn up to 25 loads a day.{' '}
                <button type="button" onClick={() => signIn('discord')} className="font-semibold text-brand-400 underline underline-offset-2">
                  Sign in with Discord
                </button>
              </p>
            )}
            <ShareButton text={shareText(state)} />
          </div>
        )}

        {/* Guess input */}
        {!gameOver && (
          <div className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={e => { setQuery(e.target.value); setShowDropdown(true); setHighlightedIndex(0) }}
                  onFocus={() => setShowDropdown(true)}
                  onBlur={() => { blurTimeout.current = setTimeout(() => setShowDropdown(false), 120) }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Guess the slot…"
                  disabled={submitting}
                  className="w-full rounded-xl border border-white/10 bg-surface-800 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500/50 focus:outline-none disabled:opacity-50"
                />
                {showDropdown && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-xl border border-white/10 bg-surface-800 shadow-xl">
                    {suggestions.map((g, i) => (
                      <button
                        key={g.id}
                        onMouseDown={e => e.preventDefault()}
                        onMouseEnter={() => setHighlightedIndex(i)}
                        onClick={() => submitGuess(g.name)}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors ${
                          i === Math.min(highlightedIndex, suggestions.length - 1)
                            ? 'bg-brand-500/15 text-white'
                            : 'text-slate-200 hover:bg-white/5'
                        }`}
                      >
                        <span>{g.name}</span>
                        <span className="text-xs text-slate-500">{g.provider}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={handleGuessClick}
                disabled={!hasExactMatch || submitting}
                className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-30 disabled:hover:bg-brand-500 transition-colors"
              >
                Guess
              </button>
            </div>
          </div>
        )}

        {/* Past guesses */}
        {state.guesses.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {state.guesses.map((g, i) => {
              const correct = state.solved && i === state.guesses.length - 1
              return (
                <span
                  key={i}
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    correct ? 'border-green-500/30 bg-green-500/10 text-green-300' : 'border-red-500/20 bg-red-500/5 text-red-300/80 line-through'
                  }`}
                >
                  {g}
                </span>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// The result without the answer, so it can be posted anywhere without spoiling the puzzle:
// "Guess the Slot #24 🎰 3/5", one square per guess, then the link.
function shareText(state: PuzzleState): string {
  const used = state.attemptsUsed
  const squares = Array.from({ length: state.maxAttempts }, (_, i) =>
    i >= used ? '⬛' : state.solved && i === used - 1 ? '🟩' : '🟥'
  ).join('')
  const score = state.solved ? `${used}/${state.maxAttempts}` : `X/${state.maxAttempts}`
  return `Guess the Slot #${state.puzzleNumber} 🎰 ${score}\n${squares}\nluckandloadtv.com/guess-the-slot`
}

// Phones open the share sheet (Discord, Messages and so on); elsewhere the text is copied.
function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const isPhone = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)
    if (isPhone && navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch {
        // Closed the share sheet, or sharing isn't allowed: copy instead.
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy your result:', text)
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15"
    >
      {copied ? <Check size={15} /> : <Share2 size={15} />}
      {copied ? 'Copied, paste it anywhere' : 'Share result'}
    </button>
  )
}

function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().split('T')[0]
}
