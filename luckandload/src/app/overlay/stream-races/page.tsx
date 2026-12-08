import type { Metadata } from 'next'
import { StreamRacesWidget } from '@/components/overlay/StreamRacesWidget'

// Stream Races giveaway overlay. Add in OBS as a Browser Source pointing to
// https://luckandloadtv.com/overlay/stream-races, sized 1280x720 (or any size with the same
// ratio). Controlled from the admin panel under "Stream Races": open entries, viewers join by
// typing the round's keyword (default "hype") in Kick/Twitch chat, then start or reroll live.
export const metadata: Metadata = {
  title: 'Stream Races – LuckAndLoadTV',
  robots: { index: false, follow: false },
}

export default function StreamRacesOverlayPage() {
  return <StreamRacesWidget />
}
