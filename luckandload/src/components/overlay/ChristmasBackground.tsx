'use client'

import { useEffect, useState } from 'react'
import { ScaledFrame } from '@/components/overlay/ScaledFrame'

// Full-canvas ambient decoration, meant to be added in OBS as its own Browser Source UNDER all
// the other widgets (and under the game capture, or behind it in the scene order -- it's fully
// transparent except for the snow and the light strip, so it reads as "falling in front of/around
// everything" however it's stacked). Designed at 1920x1080 and scaled like the other overlays.
const WIDTH = 1920
const HEIGHT = 1080
const SNOWFLAKE_COUNT = 70

interface Flake {
  left: number
  size: number
  delay: number
  duration: number
  drift: number
  opacity: number
}

function makeFlakes(count: number): Flake[] {
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    size: 3 + Math.random() * 9,
    delay: Math.random() * 18,
    duration: 11 + Math.random() * 12,
    drift: Math.random() * 120 - 60,
    opacity: 0.4 + Math.random() * 0.5,
  }))
}

export function ChristmasBackground() {
  // Generert i en effect (ikke ved render) -- Math.random() i selve rendret ville gitt et annet
  // mønster på server og klient og trigget en hydration-mismatch-advarsel i konsollen.
  const [flakes, setFlakes] = useState<Flake[] | null>(null)
  useEffect(() => {
    setFlakes(makeFlakes(SNOWFLAKE_COUNT))
  }, [])

  return (
    <ScaledFrame width={WIDTH} height={HEIGHT}>
      <style>{`
        @keyframes snow-fall {
          0%   { top: -4%; opacity: 0; transform: translateX(0) rotate(0deg); }
          8%   { opacity: var(--op); }
          92%  { opacity: var(--op); }
          100% { top: 104%; opacity: 0; transform: translateX(var(--drift)) rotate(360deg); }
        }
        @keyframes lights-twinkle {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 1; }
        }
      `}</style>
      <div className="relative h-full w-full overflow-hidden">
        {/* Snø */}
        {flakes?.map((f, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              filter: 'blur(0.4px)',
              ['--drift' as string]: `${f.drift}px`,
              ['--op' as string]: f.opacity,
              animation: `snow-fall ${f.duration}s linear ${f.delay}s infinite`,
            }}
          />
        ))}

        {/* Lysslynge langs toppen */}
        <div className="absolute inset-x-0 top-0 flex justify-center gap-10 py-1.5">
          {Array.from({ length: 28 }).map((_, i) => (
            <span
              key={i}
              className="h-3 w-3 shrink-0 rounded-full"
              style={{
                background: ['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'][i % 4],
                boxShadow: `0 0 8px 2px ${['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'][i % 4]}`,
                animation: `lights-twinkle ${1.6 + (i % 5) * 0.3}s ease-in-out ${(i % 4) * 0.3}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </ScaledFrame>
  )
}
