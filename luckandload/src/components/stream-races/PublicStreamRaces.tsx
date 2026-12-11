'use client'

import { useCallback, useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { StreamRacesStage } from '@/components/overlay/StreamRacesStage'
import { StreamRacesLeaderboards } from '@/components/stream-races/StreamRacesLeaderboards'
import {
  deriveRace, EMPTY_STREAM_RACES, EMPTY_STREAM_RACES_STATS, GAMES, PUBLIC_RACE_DELAY_MS, type StreamRacesResponse,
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
          <StreamRacesStage
            state={state ?? EMPTY_STREAM_RACES}
            offsetMs={offsetMs}
            className="aspect-video w-full"
            lastWinner={state?.stats.lastWinner}
          />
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

          {state?.serverSeedHash && (
            <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-hype/30 bg-hype/5 p-5 text-center sm:p-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-hype/15 text-hype">
                <ShieldCheck size={24} />
              </div>
              <p className="mt-3 text-lg font-black text-white">Before you say it&apos;s rigged...</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-300">
                We lock in a random seed before anyone even joins, and publish its hash right here so it
                can&apos;t be changed afterwards. Once entries close, we reveal the real seed — you can
                re-run the exact same race yourself from it.
              </p>
              <details className="mt-4 text-left">
                <summary className="cursor-pointer text-center text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-300">
                  Show the technical details
                </summary>
                <div className="mt-2 space-y-1.5 rounded-lg bg-surface-950/60 p-3 font-mono text-[11px] text-slate-400">
                  <p className="break-all">Seed hash: {state.serverSeedHash}</p>
                  {state.serverSeed ? (
                    <>
                      <p className="break-all">Server seed: {state.serverSeed}</p>
                      <p className="break-all">Client seed: {state.clientSeed}</p>
                      <p className="font-sans text-slate-500">
                        Anyone can re-hash the server seed to confirm it matches the hash above, then
                        re-run <code>buildRace()</code> (public on GitHub) with these seeds to reproduce
                        this exact race.
                      </p>
                    </>
                  ) : (
                    <p className="font-sans text-slate-500">
                      Seed committed before anyone joined. The real seed reveals once entries close.
                    </p>
                  )}
                </div>
              </details>
            </div>
          )}

          <StreamRacesLeaderboards stats={state?.stats ?? EMPTY_STREAM_RACES_STATS} />
        </>
      )}
    </div>
  )
}
