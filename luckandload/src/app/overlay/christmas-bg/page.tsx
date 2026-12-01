import type { Metadata } from 'next'
import { ChristmasBackground } from '@/components/overlay/ChristmasBackground'

// Ambient jule-bakgrunn: fallende snø + en lysslynge langs toppen. Legg den til i OBS som en
// Browser Source pekende på https://luckandloadtv.com/overlay/christmas-bg, satt til hele
// lerretet (1920x1080, eller samme sideforhold), og plasser den NEDERST i lag-rekkefølgen
// (eller øverst -- den er gjennomsiktig utenom snøen/lysene, så den fungerer uansett).
export const metadata: Metadata = {
  title: 'Christmas background – LuckAndLoadTV',
  robots: { index: false, follow: false },
}

export default function ChristmasBackgroundOverlayPage() {
  return <ChristmasBackground />
}
