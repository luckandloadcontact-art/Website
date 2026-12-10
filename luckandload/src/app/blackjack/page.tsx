'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import { canSplit, POINTS, REDEMPTION_TIERS, suitSymbol, isRedSuit, calculateHandValue } from '@/lib/blackjack'
import type { Card } from '@/lib/blackjack'
import { BlackjackCountdown } from '@/components/blackjack/BlackjackCountdown'
import { hypeReviewHref } from '@/lib/guides'

// ── Sound ─────────────────────────────────────────────────────────────────
function mkSound(type: 'deal' | 'win' | 'lose' | 'push') {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const t = ctx.currentTime

    if (type === 'deal') {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006))
      const src = ctx.createBufferSource(); src.buffer = buf
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3500; bp.Q.value = 1
      const cg = ctx.createGain(); cg.gain.value = 0.35
      src.connect(bp); bp.connect(cg); cg.connect(ctx.destination); src.start(t)
      const thump = ctx.createOscillator()
      const tg = ctx.createGain()
      thump.type = 'sine'
      thump.frequency.setValueAtTime(110, t); thump.frequency.exponentialRampToValueAtTime(55, t + 0.05)
      tg.gain.setValueAtTime(0.22, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.07)
      thump.connect(tg); tg.connect(ctx.destination); thump.start(t); thump.stop(t + 0.07)

    } else if (type === 'win') {
      ;([523, 659, 784, 1047] as const).forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'; osc.frequency.value = freq
        const d = t + i * 0.09
        g.gain.setValueAtTime(0, d)
        g.gain.linearRampToValueAtTime(0.18, d + 0.012)
        g.gain.exponentialRampToValueAtTime(0.001, d + 0.38)
        osc.connect(g); g.connect(ctx.destination)
        osc.start(d); osc.stop(d + 0.38)
      })

    } else if (type === 'lose') {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(330, t)
      osc.frequency.exponentialRampToValueAtTime(185, t + 0.3)
      g.gain.setValueAtTime(0.11, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
      osc.connect(g); g.connect(ctx.destination)
      osc.start(t); osc.stop(t + 0.35)

    } else {
      ;[0, 0.13].forEach(delay => {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'; osc.frequency.value = 440
        g.gain.setValueAtTime(0.07, t + delay)
        g.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.1)
        osc.connect(g); g.connect(ctx.destination)
        osc.start(t + delay); osc.stop(t + delay + 0.1)
      })
    }
  } catch { /* ignore */ }
}

// ── Card component ────────────────────────────────────────────────────────
function PlayingCard({ card, animClass = 'animate-deal' }: { card: Card; animClass?: string }) {
  if (card.hidden) {
    return (
      <div className={`w-16 h-24 sm:w-20 sm:h-28 lg:w-24 lg:h-36 rounded-xl flex items-center justify-center shadow-2xl select-none ${animClass}`}
        style={{ background: 'repeating-linear-gradient(45deg,#0d6e6e,#0d6e6e 4px,#0a5555 4px,#0a5555 8px)', border: '2px solid rgba(20,184,184,0.5)' }}>
        <span className="text-3xl lg:text-4xl opacity-60">🂠</span>
      </div>
    )
  }
  const red = isRedSuit(card.suit)
  const color = red ? 'text-red-500' : 'text-gray-900'
  return (
    <div className={`w-16 h-24 sm:w-20 sm:h-28 lg:w-24 lg:h-36 rounded-xl bg-white shadow-2xl flex flex-col justify-between p-1 sm:p-1.5 lg:p-2 select-none ${animClass}`}
      style={{ border: '1.5px solid #ddd' }}>
      <div className={`text-xs sm:text-sm lg:text-base font-black leading-none ${color}`}>{card.rank}<br />{suitSymbol(card.suit)}</div>
      <div className={`text-2xl sm:text-3xl lg:text-4xl text-center leading-none ${color}`}>{suitSymbol(card.suit)}</div>
      <div className={`text-xs sm:text-sm lg:text-base font-black leading-none self-end rotate-180 ${color}`}>{card.rank}<br />{suitSymbol(card.suit)}</div>
    </div>
  )
}

// ── Hand display ──────────────────────────────────────────────────────────
function HandArea({
  cards, value, label, active, done, doneLabel, doneColor, isDealer
}: {
  cards: Card[]; value: number; label: string
  active?: boolean; done?: boolean; doneLabel?: string; doneColor?: string; isDealer?: boolean
}) {
  return (
    <div className={`relative rounded-xl p-3 transition-all duration-300 ${active ? 'ring-2 ring-brand-400 ring-offset-2 ring-offset-green-900' : ''}`}>
      <p className="text-green-200 text-xs font-semibold uppercase tracking-widest mb-2">{label}</p>
      <div className="flex gap-2 sm:gap-3 min-h-24 lg:min-h-36 items-center flex-wrap">
        {cards.length === 0 && <span className="text-green-600 text-xs italic">Waiting…</span>}
        {cards.map((card, i) => (
          <PlayingCard
            key={`${card.rank}-${card.suit}-${card.hidden ? 'h' : 'v'}-${i}`}
            card={card}
            animClass={isDealer && i === 1 && !card.hidden ? 'animate-flip' : 'animate-deal'}
          />
        ))}
        {!isDealer && cards.length > 0 && (
          <div className="ml-auto text-3xl lg:text-5xl font-black text-white self-end pb-1">{value}</div>
        )}
      </div>
      {done && doneLabel && (
        <div className="absolute inset-0 rounded-xl flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <span className={`text-lg font-black ${doneColor}`}>{doneLabel}</span>
        </div>
      )}
    </div>
  )
}

// ── Status helpers ────────────────────────────────────────────────────────
function resultLabel(status: string) {
  switch (status) {
    case 'blackjack':  return { text: '🃏 Blackjack!', color: 'text-yellow-300' }
    case 'player_won': return { text: '🏆 You win!',   color: 'text-green-300'  }
    case 'push':       return { text: '🤝 Push',       color: 'text-brand-300'  }
    case 'bust':       return { text: '💥 Bust',       color: 'text-red-400'    }
    case 'dealer_won': return { text: '😤 Dealer wins',color: 'text-red-400'    }
    default:           return { text: '',              color: ''                }
  }
}

function pts(n: number) { return `+${n} loads` }

// ── Types ─────────────────────────────────────────────────────────────────
interface GameState {
  handsPlayed: number; handsRemaining: number; pointsEarnedToday: number
  streakDays: number; totalPoints: number
  activeHand: {
    id: string; handNumber: number; playerCards: Card[]; dealerCards: Card[]
    playerValue: number; splitCards: Card[] | null; splitValue: number | null
    splitStatus: string | null; playingSplit: boolean
    split2Cards?: Card[] | null; split2Value?: number | null
    split2Status?: string | null; playingSplit2?: boolean
    doubled: boolean
  } | null
}

interface Display { player: Card[]; dealer: Card[]; split: Card[]; split2: Card[] }

interface LiveHand {
  playerCards: Card[]; dealerCards: Card[]; splitCards?: Card[] | null; split2Cards?: Card[] | null
  playerValue: number; splitValue?: number; split2Value?: number; dealerValue: number
  status: string; splitStatus?: string | null; split2Status?: string | null
  playingSplit: boolean; playingSplit2?: boolean
  doubled: boolean; hand1Bust?: boolean
}

interface Result {
  playerCards: Card[]; splitCards?: Card[] | null; split2Cards?: Card[] | null; dealerCards: Card[]
  playerValue: number; splitValue?: number; split2Value?: number; dealerValue: number
  status: string; splitStatus?: string | null; split2Status?: string | null
  pointsAwarded: number; allHandsBonus: number
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function BlackjackPage() {
  const { data: session, status } = useSession()
  const [gs, setGs] = useState<GameState | null>(null)
  const [display, setDisplay] = useState<Display>({ player: [], dealer: [], split: [], split2: [] })
  const [live, setLive] = useState<LiveHand | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [dealing, setDealing] = useState(false)
  const [acting, setActing] = useState(false)
  const [animating, setAnimating] = useState(false)
  const busyRef = useRef(false)

  const fetchState = useCallback(async () => {
    const res = await fetch('/api/blackjack/state')
    if (!res.ok) return
    const data: GameState = await res.json()
    setGs(data)
    if (data.activeHand) {
      const ah = data.activeHand
      setDisplay({
        player: ah.playerCards,
        dealer: ah.dealerCards,
        split: ah.splitCards ?? [],
        split2: ah.split2Cards ?? [],
      })
      setLive({
        playerCards: ah.playerCards, dealerCards: ah.dealerCards,
        splitCards: ah.splitCards, split2Cards: ah.split2Cards ?? null,
        playerValue: ah.playerValue,
        splitValue: ah.splitValue ?? 0,
        split2Value: ah.split2Value ?? 0,
        dealerValue: 0, status: 'active',
        splitStatus: ah.splitStatus, split2Status: ah.split2Status ?? null,
        playingSplit: ah.playingSplit, playingSplit2: ah.playingSplit2 ?? false,
        doubled: ah.doubled,
      })
    }
  }, [])

  useEffect(() => { if (status === 'authenticated') fetchState() }, [status, fetchState])

  async function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)) }

  async function revealCard(target: 'player' | 'dealer' | 'split' | 'split2', card: Card) {
    mkSound('deal')
    setDisplay(p => ({ ...p, [target]: [...p[target], card] }))
    await sleep(280)
  }

  // ── Deal ──
  async function dealHand() {
    if (busyRef.current) return
    busyRef.current = true
    setDealing(true); setResult(null); setLive(null)
    setDisplay({ player: [], dealer: [], split: [], split2: [] })

    const res = await fetch('/api/blackjack/deal', { method: 'POST' })
    const data = await res.json()
    setDealing(false)

    if (!res.ok) { alert(data.error); busyRef.current = false; return }

    setAnimating(true)
    await revealCard('player', data.playerCards[0])
    await revealCard('dealer', data.dealerCards[0])
    await revealCard('player', data.playerCards[1])
    await revealCard('dealer', data.dealerCards[1])
    setAnimating(false)

    if (data.status !== 'active') {
      setDisplay({ player: data.playerCards, dealer: data.dealerCards, split: [], split2: [] })
      if (data.status === 'blackjack' || data.status === 'player_won') mkSound('win')
      else if (data.status === 'bust' || data.status === 'dealer_won') mkSound('lose')
      else mkSound('push')
      setResult({ ...data, splitCards: null, split2Cards: null, splitValue: undefined, split2Value: undefined, dealerValue: 0 })
    } else {
      setLive({
        playerCards: data.playerCards, dealerCards: data.dealerCards,
        splitCards: null, split2Cards: null,
        playerValue: data.playerValue, splitValue: 0, split2Value: 0,
        dealerValue: 0, status: 'active', splitStatus: null, split2Status: null,
        playingSplit: false, playingSplit2: false, doubled: false,
      })
    }

    busyRef.current = false
    fetchState()
  }

  // ── Action ──
  async function sendAction(action: 'hit' | 'stand' | 'double' | 'split') {
    if (busyRef.current || !live) return
    busyRef.current = true
    setActing(true)

    // Remember which hand we were acting on before the API call
    const actionTarget = live.playingSplit2 ? 'split2' : live.playingSplit ? 'split' : 'player'

    const res = await fetch('/api/blackjack/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    const data = await res.json()
    setActing(false)

    if (!res.ok) { alert(data.error); busyRef.current = false; return }

    const bothDone =
      data.status !== 'active' &&
      (!data.splitStatus || data.splitStatus !== 'active') &&
      (!data.split2Status || data.split2Status !== 'active')

    // ── Split animation ──
    if (action === 'split') {
      if (data.split2Cards) {
        // Re-split: animate new split1 and split2 cards
        setAnimating(true)
        setDisplay(p => ({ ...p, split: [], split2: [] }))
        await revealCard('split',  data.splitCards[0])
        await revealCard('split2', data.split2Cards[0])
        await revealCard('split',  data.splitCards[1])
        await revealCard('split2', data.split2Cards[1])
        setAnimating(false)
        setLive({
          ...data,
          splitValue: calculateHandValue(data.splitCards),
          split2Value: calculateHandValue(data.split2Cards),
          dealerValue: 0,
        })
      } else {
        // Original split: animate new hand1 and split1 cards
        setAnimating(true)
        setDisplay(p => ({ ...p, player: [], split: [] }))
        await revealCard('player', data.playerCards[0])
        await revealCard('split',  data.splitCards[0])
        await revealCard('player', data.playerCards[1])
        await revealCard('split',  data.splitCards[1])
        setAnimating(false)
        setLive({
          ...data,
          splitValue: calculateHandValue(data.splitCards),
          split2Value: 0,
          dealerValue: 0,
        })
      }
      busyRef.current = false; return
    }

    // ── Reveal new card on the hand that was acted on ──
    if (action === 'hit' || action === 'double') {
      const prevCount = actionTarget === 'split2' ? display.split2.length
        : actionTarget === 'split' ? display.split.length
        : display.player.length
      const newCard = actionTarget === 'split2' ? data.split2Cards?.[prevCount]
        : actionTarget === 'split' ? data.splitCards?.[prevCount]
        : data.playerCards[prevCount]
      if (newCard) {
        setAnimating(true)
        await revealCard(actionTarget, newCard)
        setAnimating(false)
      }
    }

    // ── Transition: hand1 done → playing split1 ──
    if (data.playingSplit && !data.playingSplit2 && data.splitStatus === 'active' && !bothDone) {
      setDisplay(p => ({ ...p, player: data.playerCards }))
      setLive({
        ...data,
        splitValue: calculateHandValue(data.splitCards ?? []),
        split2Value: 0,
        dealerValue: 0,
      })
      busyRef.current = false; fetchState(); return
    }

    // ── Transition: split1 done → playing split2 ──
    if (data.playingSplit && data.playingSplit2 && data.split2Status === 'active' && !bothDone) {
      setDisplay(p => ({ ...p, split: data.splitCards ?? [] }))
      setLive({
        ...data,
        splitValue: calculateHandValue(data.splitCards ?? []),
        split2Value: calculateHandValue(data.split2Cards ?? []),
        dealerValue: 0,
      })
      busyRef.current = false; fetchState(); return
    }

    // ── All done — reveal dealer cards ──
    if (bothDone && data.dealerCards) {
      setAnimating(true)
      const dealer = data.dealerCards
      setDisplay(p => ({
        ...p,
        dealer: [dealer[0], { ...dealer[1], hidden: false }],
        player: data.playerCards,
        split: data.splitCards ?? [],
        split2: data.split2Cards ?? [],
      }))
      mkSound('deal')
      await sleep(400)
      for (let i = 2; i < dealer.length; i++) {
        mkSound('deal')
        setDisplay(p => ({ ...p, dealer: dealer.slice(0, i + 1) }))
        await sleep(350)
      }
      setAnimating(false)

      const anyWon = data.status === 'player_won' || data.status === 'blackjack'
        || data.splitStatus === 'player_won' || data.splitStatus === 'blackjack'
        || data.split2Status === 'player_won' || data.split2Status === 'blackjack'
      const anyPush = data.status === 'push' || data.splitStatus === 'push' || data.split2Status === 'push'
      if (anyWon) mkSound('win')
      else if (anyPush) mkSound('push')
      else mkSound('lose')

      setResult(data)
      setLive(null)
    } else if (!bothDone) {
      setLive(prev => prev ? { ...prev, ...data } : data)
    }

    busyRef.current = false
    fetchState()
  }

  // Auto-stand at 21
  useEffect(() => {
    if (!live || acting || animating || busyRef.current) return
    const val = live.playingSplit2
      ? calculateHandValue(live.split2Cards ?? [])
      : live.playingSplit
      ? calculateHandValue(live.splitCards ?? [])
      : live.playerValue
    if (val === 21 && live.status === 'active') {
      sendAction('stand')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live?.playerValue, live?.splitValue, live?.split2Value, live?.playingSplit, live?.playingSplit2])

  // ── Loading / unauth ──
  // The heading is part of the loading state too, so it's in the HTML the server sends.
  if (status === 'loading') return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold text-white">🃏 Daily Blackjack</h1>
      <div className="h-6 w-6 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
    </main>
  )

  if (status === 'unauthenticated') return (
    <main className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-white">🃏 Daily Blackjack</h1>
        <p className="text-surface-300">Sign in with Discord to play</p>
        <button onClick={() => signIn('discord')}
          className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold transition-colors">
          Sign in with Discord
        </button>
      </div>
    </main>
  )

  const isSplit = !!(live?.splitCards?.length || display.split.length > 0 || result?.splitCards?.length)
  const isSplit2 = !!(live?.split2Cards?.length || display.split2.length > 0 || result?.split2Cards?.length)
  const isActiveHand = !!live && live.status === 'active'
  const busy = dealing || acting || animating

  // Active hand value for hit/stand logic
  const activeHandValue = live?.playingSplit2
    ? calculateHandValue(live.split2Cards ?? [])
    : live?.playingSplit
    ? calculateHandValue(live.splitCards ?? [])
    : live?.playerValue ?? 0

  const canPlayerHit = isActiveHand && !busy && activeHandValue < 21

  // Current hand's card count for double eligibility
  const currentHandCards = live?.playingSplit2 ? display.split2 : live?.playingSplit ? display.split : display.player
  const doubleDisabled = busy || currentHandCards.length > 2

  // Show split button: original split (on hand1) or re-split (on split1)
  const showSplitBtn = isActiveHand && !busy && (
    (!live.playingSplit && !live.playingSplit2 && !isSplit && canSplit(live.playerCards ?? [])) ||
    (live.playingSplit && !live.playingSplit2 && !isSplit2 && canSplit(live.splitCards ?? []))
  )

  const nextTier = REDEMPTION_TIERS.find(t => (gs?.totalPoints ?? 0) < t.points)
  const progressPct = nextTier ? Math.min(100, ((gs?.totalPoints ?? 0) / nextTier.points) * 100) : 100

  const dealerVal = display.dealer.filter(c => !c.hidden).length > 0
    ? calculateHandValue(display.dealer.filter(c => !c.hidden))
    : 0

  // Done overlay labels for each hand
  const split1Bust = isSplit && !result && live?.playingSplit2 && calculateHandValue(display.split) > 21
  const split1DoneLabel = split1Bust ? '💥 Bust' : result?.splitStatus ? resultLabel(result.splitStatus).text : undefined

  return (
    <main className="px-4 pt-24 pb-8">
      <div className="max-w-3xl lg:max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-black text-white">Daily Blackjack</h1>
          <p className="text-surface-400 text-sm mt-1">3 free hands per day · Earn loads · Climb the tiers</p>
        </div>

        {/* Stats */}
        {gs && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-surface-800 rounded-xl p-3 text-center">
              <div className="text-2xl font-black text-brand-400">{gs.handsRemaining}</div>
              <div className="text-xs text-surface-400">Hands today</div>
            </div>
            <div className="bg-surface-800 rounded-xl p-3 text-center">
              <div className="text-2xl font-black text-yellow-400">{gs.totalPoints.toLocaleString('en-US')}</div>
              <div className="text-xs text-surface-400">Total loads</div>
            </div>
            <div className="bg-surface-800 rounded-xl p-3 text-center">
              <div className="text-2xl font-black text-orange-400">🔥 {gs.streakDays}</div>
              <div className="text-xs text-surface-400">Day streak</div>
            </div>
          </div>
        )}

        {/* Progress */}
        {gs && nextTier && (
          <div className="bg-surface-800 rounded-xl p-3 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-surface-300">Progress to {nextTier.emoji} {nextTier.name}</span>
              <span className="text-white font-medium">{gs.totalPoints.toLocaleString('en-US')} / {nextTier.points.toLocaleString('en-US')} loads</span>
            </div>
            <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-700"
                style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        {/* Game table */}
        <div className="rounded-2xl overflow-hidden shadow-2xl">
          <div className="bg-gradient-to-br from-green-900 via-green-800 to-green-900 p-5 lg:p-10 space-y-4 lg:space-y-8 min-h-[400px] lg:min-h-[560px]"
            style={{ backgroundImage: 'radial-gradient(ellipse at 50% 50%, rgba(34,197,94,0.12) 0%, transparent 70%)' }}>

            {/* Dealer */}
            <div>
              <p className="text-green-300 text-xs font-semibold uppercase tracking-widest mb-1">
                Dealer {dealerVal > 0 && <span className="text-white ml-1">{dealerVal}</span>}
              </p>
              <div className="flex gap-2 sm:gap-3 min-h-24 lg:min-h-36 items-center">
                {display.dealer.length === 0 && <span className="text-green-700 text-sm italic">Waiting…</span>}
                {display.dealer.map((card, i) => (
                  <PlayingCard
                    key={`${card.rank}-${card.suit}-${card.hidden ? 'h' : 'v'}-${i}`}
                    card={card}
                    animClass={i === 1 && !card.hidden && result ? 'animate-flip' : 'animate-deal'}
                  />
                ))}
              </div>
            </div>

            {/* Result banner */}
            {result && (
              <div className="text-center space-y-1 animate-up py-1">
                {isSplit ? (
                  <div className="flex justify-center gap-6 flex-wrap">
                    <div>
                      <div className={`text-base font-black ${resultLabel(result.status).color}`}>
                        Hand 1: {resultLabel(result.status).text}
                      </div>
                    </div>
                    {result.splitStatus && (
                      <div>
                        <div className={`text-base font-black ${resultLabel(result.splitStatus).color}`}>
                          {isSplit2 ? 'Split 1' : 'Split'}: {resultLabel(result.splitStatus).text}
                        </div>
                      </div>
                    )}
                    {isSplit2 && result.split2Status && (
                      <div>
                        <div className={`text-base font-black ${resultLabel(result.split2Status).color}`}>
                          Split 2: {resultLabel(result.split2Status).text}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={`text-2xl font-black ${resultLabel(result.status).color}`}>
                    {resultLabel(result.status).text}
                  </div>
                )}
                <div className="text-brand-300 font-semibold">{pts(result.pointsAwarded)}</div>
                {result.allHandsBonus > 0 && <div className="text-brand-300 text-sm">✅ All hands +{result.allHandsBonus}</div>}
              </div>
            )}

            {/* Player hands */}
            <div className={isSplit2 ? 'grid grid-cols-3 gap-2' : isSplit ? 'grid grid-cols-2 gap-3' : ''}>
              {/* Hand 1 */}
              <HandArea
                cards={display.player}
                value={live?.playerValue ?? calculateHandValue(display.player)}
                label={isSplit ? 'Hand 1' : `You${live ? ` — Hand ${gs?.handsPlayed ?? 0}+1/3` : ''}`}
                active={isActiveHand && !live?.playingSplit && !live?.playingSplit2}
                done={isSplit && !!(live?.playingSplit || live?.playingSplit2 || result)}
                doneLabel={live?.hand1Bust ? '💥 Bust' : result ? resultLabel(result.status).text : undefined}
                doneColor={resultLabel(result?.status ?? '').color}
              />

              {/* Split 1 */}
              {isSplit && (
                <HandArea
                  cards={display.split}
                  value={live?.splitValue ?? calculateHandValue(display.split)}
                  label={isSplit2 ? 'Split 1' : 'Split'}
                  active={isActiveHand && !!live?.playingSplit && !live?.playingSplit2}
                  done={!!(live?.playingSplit2 || result?.splitStatus)}
                  doneLabel={split1DoneLabel}
                  doneColor={resultLabel(result?.splitStatus ?? '').color}
                />
              )}

              {/* Split 2 */}
              {isSplit2 && (
                <HandArea
                  cards={display.split2}
                  value={live?.split2Value ?? calculateHandValue(display.split2)}
                  label="Split 2"
                  active={isActiveHand && !!live?.playingSplit2}
                  done={!!(result?.split2Status)}
                  doneLabel={result?.split2Status ? resultLabel(result.split2Status).text : undefined}
                  doneColor={resultLabel(result?.split2Status ?? '').color}
                />
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="bg-surface-900 p-4 lg:p-6">
            {!isActiveHand ? (
              <button onClick={dealHand} disabled={busy || gs?.handsRemaining === 0}
                className="w-full py-3 lg:py-5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black text-lg lg:text-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-brand-500/20">
                {dealing ? '🃏 Dealing…' : gs?.handsRemaining === 0 ? <BlackjackCountdown /> : '🃏 Deal Hand'}
              </button>
            ) : (
              <div className={`grid gap-3 ${showSplitBtn ? 'grid-cols-4' : 'grid-cols-3'}`}>
                <button onClick={() => sendAction('hit')} disabled={!canPlayerHit || busy}
                  className="py-3 lg:py-4 rounded-xl bg-green-600 hover:bg-green-700 text-white font-black lg:text-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                  Hit
                </button>
                <button onClick={() => sendAction('stand')} disabled={busy}
                  className="py-3 lg:py-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black lg:text-lg transition-all disabled:opacity-30">
                  Stand
                </button>
                <button
                  onClick={() => sendAction('double')}
                  disabled={doubleDisabled}
                  className="py-3 lg:py-4 rounded-xl bg-yellow-600 hover:bg-yellow-700 text-white font-black lg:text-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed flex flex-col items-center leading-none gap-0.5">
                  <span>Double</span>
                  <span className="text-[10px] font-normal opacity-75">win ×2 / lose ×2</span>
                </button>
                {showSplitBtn && (
                  <button onClick={() => sendAction('split')} disabled={busy}
                    className="py-3 lg:py-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black lg:text-lg transition-all disabled:opacity-30">
                    Split
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Rewards */}
        <div className="rounded-xl overflow-hidden border border-white/8">
          <div className="bg-surface-800 px-5 py-4 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">🎁</span>
              <h3 className="text-white font-bold">Rewards</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 border border-brand-500/30 px-3 py-1 text-xs font-semibold text-brand-300 uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse" />
              Coming Soon
            </span>
          </div>

          <div className="bg-surface-800/60 p-5 space-y-5">
            <p className="text-slate-400 text-sm leading-relaxed">
              Collect loads every day and redeem them for real prizes — merch, bonus codes, and exclusive rewards. The more you play, the bigger the prizes.
            </p>

            <div className="rounded-xl border border-yellow-500/25 bg-yellow-500/5 p-4 flex gap-3">
              <span className="text-yellow-400 text-lg flex-shrink-0 mt-px">⚠️</span>
              <div>
                <p className="text-sm font-semibold text-white mb-1">Hype.bet referral required</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  To be eligible for any reward, you must be registered on{' '}
                  <a href="https://hype.bet/LuckAndLoad" target="_blank" rel="noopener noreferrer"
                    className="text-hype hover:underline font-medium">Hype.bet</a>{' '}
                  under the <span className="text-white font-semibold">LuckAndLoadTV</span> referral code.{' '}
                  Not sure it's for you?{' '}
                  <Link href={hypeReviewHref()} className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
                    Read our review
                  </Link>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {REDEMPTION_TIERS.map(tier => (
                <div key={tier.name} className="relative rounded-xl border border-white/8 bg-surface-700/50 p-4 text-center overflow-hidden select-none">
                  <div className="absolute inset-0 bg-surface-900/50 backdrop-blur-[2px] flex items-center justify-center z-10">
                    <span className="text-2xl">🔒</span>
                  </div>
                  <div className="text-2xl mb-1">{tier.emoji}</div>
                  <div className="text-white font-bold text-sm">{tier.name}</div>
                  <div className="text-slate-500 text-xs mt-0.5">{tier.points.toLocaleString('en-US')} loads</div>
                </div>
              ))}
            </div>

            <p className="text-slate-600 text-xs text-center">Reward details will be announced when the system launches.</p>
          </div>
        </div>

        {/* Points guide */}
        <div className="bg-surface-800 rounded-xl p-5 space-y-3">
          <h3 className="text-white font-bold text-sm">Loads per hand</h3>
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-sm">
            <div className="flex justify-between text-yellow-400"><span>🃏 Blackjack</span><span>{pts(POINTS.blackjack)}</span></div>
            <div className="flex justify-between text-green-400"><span>🏆 Win</span><span>{pts(POINTS.win)}</span></div>
            <div className="flex justify-between text-brand-400"><span>🤝 Push</span><span>{pts(POINTS.push)}</span></div>
            <div className="flex justify-between text-surface-400"><span>💥 Bust / Lose</span><span>{pts(POINTS.lose)}</span></div>
            <div className="flex justify-between text-yellow-500"><span>✌️ Double win</span><span>+{POINTS.win * 2} loads</span></div>
            <div className="flex justify-between text-red-400"><span>💀 Double lose</span><span>{POINTS.doubleLose} loads</span></div>
            <div className="flex justify-between text-purple-400"><span>🃏 Split win</span><span>+{POINTS.win} loads</span></div>
            <div className="flex justify-between text-red-400"><span>🃏 Split lose</span><span>{POINTS.splitLose} loads</span></div>
            <div className="flex justify-between text-brand-400 col-span-2"><span>✅ All 3 hands played</span><span>{pts(POINTS.allHandsBonus)}</span></div>
          </div>
          <div className="border-t border-surface-700 pt-3 space-y-1">
            <p className="text-surface-500 text-xs font-semibold uppercase tracking-widest">Redemption tiers</p>
            {REDEMPTION_TIERS.map(t => (
              <div key={t.name} className="flex justify-between text-sm">
                <span className="text-white">{t.emoji} {t.name}</span>
                <span className="text-surface-400">{t.points.toLocaleString('en-US')} loads</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  )
}
