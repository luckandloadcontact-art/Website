import type { Metadata } from 'next'
import { LuckAndLoadVsHypeWidget } from '@/components/overlay/LuckAndLoadVsHypeWidget'

// LuckAndLoad vs Hype battle score, Christmas-themed. Add it in OBS as a Browser Source pointing
// to https://luckandloadtv.com/overlay/luckandload-vs-hype, sized 520x150 (or any size with the
// same ratio). Results are added in the admin panel under "LL vs Hype" and show up within 15
// seconds.
export const metadata: Metadata = {
  title: 'LuckAndLoad vs Hype – LuckAndLoadTV',
  robots: { index: false, follow: false },
}

export default function LuckAndLoadVsHypeOverlayPage() {
  return <LuckAndLoadVsHypeWidget />
}
