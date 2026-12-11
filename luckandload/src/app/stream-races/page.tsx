import type { Metadata } from 'next'
import { PublicStreamRaces } from '@/components/stream-races/PublicStreamRaces'

// Public, shareable Stream Races viewer -- not linked from the Navbar on purpose. Kristian/Simon
// share this URL in chat when a race is running. Not an evergreen content page (empty/idle
// between races), so it's left out of search results like /admin and /overlay.
export const metadata: Metadata = {
  title: 'Stream Races – LuckAndLoadTV',
  description: 'Watch our live Stream Races giveaway and check the provably-fair details yourself.',
  robots: { index: false, follow: false },
}

export default function StreamRacesPage() {
  return <PublicStreamRaces />
}
