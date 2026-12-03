import type { Casino } from '@/lib/casinos'

// Sticky quick-facts panel next to the review body (currently only shown when a casino has a
// `trustScore`, so existing review pages without one are unaffected). We skip a qualitative
// "Trust Score: High/Medium/Low" verdict like some competitor sites show -- that would imply we've
// checked things like licence validity, which we often haven't yet. The real, checkable Trustpilot
// number stands on its own instead.
export function CasinoSidebar({ casino }: { casino: Casino }) {
  const { trustScore, bonusType, details, playUrl } = casino

  return (
    // top-28 clears the site's sticky navbar (96px tall at the lg breakpoint where this sticks).
    <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
      {trustScore && (
        <div className="rounded-xl border border-white/10 bg-surface-800 p-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-bold text-white">
              <span className="text-gold-400">★</span> Rating
            </p>
            <p className="text-lg font-black text-gold-400">
              {trustScore.rating}/{trustScore.outOf}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gold-400"
              style={{ width: `${(trustScore.rating / trustScore.outOf) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {trustScore.source} · {trustScore.reviewCount} reviews · checked{' '}
            {new Date(`${trustScore.checked}T00:00:00Z`).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
              timeZone: 'UTC',
            })}
          </p>
        </div>
      )}

      {bonusType && (
        <div className="rounded-xl border border-white/10 bg-surface-800 p-5">
          <p className="mb-1 text-sm font-bold text-white">Bonus Type</p>
          <p className="mb-2 text-lg font-black text-hype">{bonusType.label}</p>
          <p className="text-xs leading-5 text-slate-400">{bonusType.text}</p>
        </div>
      )}

      {details.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-surface-800 p-5">
          <p className="mb-3 text-sm font-bold text-white">Casino Details</p>
          <dl className="space-y-2.5 text-sm">
            {details.map(detail => (
              <div key={detail.label} className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-slate-400">{detail.label}</dt>
                <dd className="text-right font-semibold text-white">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <a
        href={playUrl}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="block rounded-xl bg-hype px-5 py-3.5 text-center text-base font-black uppercase tracking-wide text-black transition-colors hover:bg-hype/90"
      >
        Claim Bonus
      </a>
    </aside>
  )
}
