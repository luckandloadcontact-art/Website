'use client'

import { ScaledFrame } from '@/components/overlay/ScaledFrame'

// Liten, dekorativ julenisse til et hjørne av streamen. Designet som et kvadrat (160x160) slik
// at den kan skaleres fritt uten å bli forvrengt uansett hvor stor OBS-kilden settes til.
const WIDTH = 160
const HEIGHT = 160

export function SantaWidget() {
  return (
    <ScaledFrame width={WIDTH} height={HEIGHT}>
      <style>{`
        @keyframes santa-bob {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50%      { transform: translateY(-9px) rotate(3deg); }
        }
      `}</style>
      <div className="flex h-full w-full items-end justify-center">
        <span
          className="select-none text-[108px] leading-none [filter:drop-shadow(0_6px_10px_rgba(0,0,0,0.5))]"
          style={{ animation: 'santa-bob 3.6s ease-in-out infinite' }}
        >
          🎅
        </span>
      </div>
    </ScaledFrame>
  )
}
