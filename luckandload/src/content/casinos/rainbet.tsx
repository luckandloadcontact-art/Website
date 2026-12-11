import { GuideH2, GuideP } from '@/components/guides/GuideContent'

// Rainbet is a brand-new partner (confirmed 2026-12-11) -- we haven't played here yet, and we're
// still confirming the welcome bonus terms and operator/licence details directly with them, so
// this is intentionally short until that comes back. See the comment above the `rainbet` entry in
// src/lib/casinos.ts for exactly what's still missing. Don't fill in numbers from review sites --
// public sources disagree with each other too much to trust here.
export default function RainbetReview({ playUrl }: { playUrl: string }) {
  return (
    <>
      <GuideH2>Overview</GuideH2>
      <GuideP>
        Rainbet is a brand-new partner for us, and we haven&apos;t played here ourselves yet, so this is a
        first look, not a verdict built on experience. Their panel lists a 250% welcome bonus, but we
        haven&apos;t been able to confirm the actual terms yet and have asked Rainbet directly. We&apos;ll
        fill in the real numbers, operator and licence details here once we have them confirmed.
      </GuideP>
      <GuideP>
        Sign up through{' '}
        <a href={playUrl} target="_blank" rel="sponsored noopener noreferrer" className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
          our link
        </a>{' '}
        and our partner tracking is applied automatically.
      </GuideP>
    </>
  )
}
