'use client'

import { useCallback, useEffect, useState } from 'react'
import { StreamRacesStage } from '@/components/overlay/StreamRacesStage'
import {
  deriveRace, EMPTY_STREAM_RACES, GAMES, PUBLIC_RACE_DELAY_MS, type StreamRacesResponse,
} from '@/lib/streamRaces'

// The public face of Stream Races: anyone with the link can watch a race live and check the
// provably-fair info, without needing OBS or the admin tab. Deliberately renders ~8s behind real
// time (see PUBLIC_RACE_DELAY_MS) -- the stream itself already runs a few seconds delayed, so this
// just has to not be AHEAD of what's already aired, which a fixed offset on the same "now" that
// already drives StreamRacesStage/deriveRace handles with no other changes needed.
export function PublicStreamRaces() {
  const [state, setState] = useState<StreamRacesResponse | null>(null)
  const [offsetMs, setOffsetMs] = useState(0)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    const res = await fetch('/api/stream-races', { cache: 'no-store' })
    if (!res.ok) {
      setFailed(true)
      return
    }
    setFailed(false)
    const data: StreamRacesResponse = await res.json()
    setOffsetMs(Date.parse(data.serverNow) - Date.now() - PUBLIC_RACE_DELAY_MS)
    setState(data)
  }, [])

  useEffect(() => {
    load()
    const poll = setInterval(load, 2_000)
    return () => clearInterval(poll)
  }, [load])

  const phase = state?.phase ?? 'idle'
  const players = state?.players ?? []
  const displayPhase = state ? deriveRace(state, Date.now() + offsetMs).displayPhase : 'idle'

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 text-center">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-brand-400">LuckAndLoadTV</p>
        <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">Stream Races</h1>
        <p className="mt-2 text-sm text-slate-400">
          Type the keyword in our Kick or Twitch chat to join. Watch it play out here.
        </p>
      </div>

      {failed ? (
        <p className="py-16 text-center text-sm text-slate-500">Couldn&apos;t load Stream Races right now.</p>
      ) : (
        <>
          <StreamRacesStage state={state ?? EMPTY_STREAM_RACES} offsetMs={offsetMs} className="aspect-video w-full" />
          <div className="mt-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Round #{state?.id ?? 0} · {GAMES[state?.game ?? 'cargo'].title} · Keyword &quot;{state?.keyword ?? 'hype'}&quot;
            </p>
            <p className="mt-1 text-xl font-black text-white">
              {phase === 'idle' && 'No race running right now'}
              {phase === 'open' && displayPhase === 'open' && `${players.length} joined — entries open`}
              {phase === 'open' && displayPhase === 'countdown' && 'Starting soon…'}
              {phase === 'running' && displayPhase === 'running' && 'Race running…'}
              {phase === 'running' && displayPhase === 'winner' && 'Race finished!'}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
