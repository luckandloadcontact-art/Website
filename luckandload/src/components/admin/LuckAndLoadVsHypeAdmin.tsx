'use client'

import { useCallback, useEffect, useState } from 'react'
import { Swords, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { formatDate } from '@/lib/utils'
import type { LvhScore, LvhWinner } from '@/lib/luckandloadVsHype'

// Admin tab for the Christmas "LuckAndLoad vs Hype" battle widget: one click adds the winner, and
// the stream overlay (/overlay/luckandload-vs-hype) picks it up within 15 seconds. Same pattern
// as ChatVsAdmin.
export function LuckAndLoadVsHypeAdmin() {
  const [score, setScore] = useState<LvhScore | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const res = await fetch('/api/luckandload-vs-hype', { cache: 'no-store' })
    if (!res.ok) {
      setFailed(true)
      return
    }
    setFailed(false)
    setScore(await res.json())
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function addWinner(winner: LvhWinner) {
    setBusy(true)
    try {
      const res = await fetch('/api/admin/luckandload-vs-hype', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winner }),
      })
      if (!res.ok) throw new Error()
      toast.success(winner === 'luckandload' ? 'LuckAndLoad +1' : 'Hype +1')
      await load()
    } catch {
      toast.error('Could not save the result')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Remove this result?')) return
    setBusy(true)
    try {
      const res = await fetch(`/api/admin/luckandload-vs-hype?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Result removed')
      await load()
    } catch {
      toast.error('Could not remove the result')
    } finally {
      setBusy(false)
    }
  }

  if (failed) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-slate-400">
          Results could not be loaded. Check that <code>supabase/migrations/014_luckandload_vs_hype.sql</code> has
          been run.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 pb-0 font-semibold text-white">
          <Swords size={15} className="text-brand-500" />
          🎄 LuckAndLoad vs Hype
        </h2>
        <p className="pt-1 text-xs text-slate-500">
          Christmas battle widget. Add the winner of each round, and the score on stream updates within 15 seconds.
          OBS browser source: <code>luckandloadtv.com/overlay/luckandload-vs-hype</code>, 760×220.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center gap-8 text-center">
          <div>
            <p className="text-5xl font-black tabular-nums text-brand-400">{score?.luckandload ?? '–'}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">LuckAndLoad</p>
          </div>
          <span className="text-xl font-black italic text-gold-400">VS</span>
          <div>
            <p className="text-5xl font-black tabular-nums text-hype">{score?.hype ?? '–'}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">Hype</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={busy || !score}
            onClick={() => addWinner('luckandload')}
            className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-600 disabled:opacity-40"
          >
            LuckAndLoad won
          </button>
          <button
            type="button"
            disabled={busy || !score}
            onClick={() => addWinner('hype')}
            className="rounded-xl bg-hype px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-hype/90 disabled:opacity-40"
          >
            Hype won
          </button>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Latest results</p>
          {score && score.recent.length === 0 && <p className="text-sm text-slate-500">No results yet.</p>}
          <ul className="divide-y divide-white/5">
            {score?.recent.map(result => (
              <li key={result.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-slate-400">{formatDate(result.playedOn)}</span>
                <span className={result.winner === 'luckandload' ? 'font-semibold text-brand-400' : 'font-semibold text-hype'}>
                  {result.winner === 'luckandload' ? 'LuckAndLoad won' : 'Hype won'}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(result.id)}
                  className="text-slate-500 transition-colors hover:text-red-400 disabled:opacity-40"
                  aria-label="Remove result"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
