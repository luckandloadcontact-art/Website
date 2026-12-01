import type { Metadata } from 'next'
import { SantaWidget } from '@/components/overlay/SantaWidget'

// Liten julenisse-widget til et hjørne av streamen. Legg den til i OBS som en Browser Source
// pekende på https://luckandloadtv.com/overlay/santa, sized 160x160 (eller samme sideforhold).
export const metadata: Metadata = {
  title: 'Santa – LuckAndLoadTV',
  robots: { index: false, follow: false },
}

export default function SantaOverlayPage() {
  return <SantaWidget />
}
