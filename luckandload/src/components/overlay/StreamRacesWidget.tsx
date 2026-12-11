'use client'

import { useEffect, useState } from 'react'
import { ScaledFrame } from '@/components/overlay/ScaledFrame'
import { StreamRacesStage } from '@/components/overlay/StreamRacesStage'
import {
  EMPTY_STREAM_RACES, type JoinedPlayer, type StreamRacesResponse, type StreamRacesState,
} from '@/lib/streamRaces'

const WIDTH = 1280
const HEIGHT = 720
const POLL_MS = 1_500

// Optional OBS browser-source version of Stream Races, for anyone who'd rather add it as a
// separate source than capture the admin tab directly (that's the default workflow -- see
// StreamRacesAdmin.tsx, which embeds the same <StreamRacesStage> inline). Just polling +
// ScaledFrame around the shared stage.
export function StreamRacesWidget() {
  const [state, setState] = useState<StreamRacesState>(EMPTY_STREAM_RACES)
  const [offsetMs, setOffsetMs] = useState(0) // server clock minus this PC's clock
  const [lastWinner, setLastWinner] = useState<JoinedPlayer | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/stream-races', { cache: 'no-store' })
        if (!res.ok || cancelled) return
        const data: StreamRacesResponse = await res.json()
        setOffsetMs(Date.parse(data.serverNow) - Date.now())
        setState(data)
        setLastWinner(data.stats.lastWinner)
      } catch {
        // Keep the last known state; the animation keeps running locally.
      }
    }
    load()
    const poll = setInterval(load, POLL_MS)
    return () => {
      cancelled = true
      clearInterval(poll)
    }
  }, [])

  return (
    <ScaledFrame width={WIDTH} height={HEIGHT}>
      <StreamRacesStage state={state} offsetMs={offsetMs} className="h-full w-full" lastWinner={lastWinner} />
    </ScaledFrame>
  )
}
