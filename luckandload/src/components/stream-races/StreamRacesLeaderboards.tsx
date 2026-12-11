import { Crown, Skull, Trophy } from 'lucide-react'
import { PLATFORM_COLORS, mostUnluckyLeaderboard, winsLeaderboard, type PlayerStats, type StreamRacesStats } from '@/lib/streamRaces'

function Row({ rank, player, value, suffix }: { rank: number; player: PlayerStats; value: number; suffix: string }) {
  return (
    <li className="flex items-center gap-2.5 py-1.5 text-sm">
      <span className="w-4 shrink-0 text-right font-bold tabular-nums text-slate-500">{rank}</span>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: PLATFORM_COLORS[player.platform] }} />
      <span className="min-w-0 flex-1 truncate font-semibold" style={{ color: PLATFORM_COLORS[player.platform] }}>
        {player.name}
      </span>
      <span className="shrink-0 font-bold tabular-nums text-white">
        {value} <span className="font-normal text-slate-500">{suffix}</span>
      </span>
    </li>
  )
}

// Cross-round Stream Races stats, shown on both the admin tab and the public /stream-races page.
// Purely a function of the stats blob the GET route already returns -- no extra fetch of its own.
export function StreamRacesLeaderboards({ stats, compact }: { stats: StreamRacesStats; compact?: boolean }) {
  const wins = winsLeaderboard(stats, compact ? 5 : 10)
  const unlucky = mostUnluckyLeaderboard(stats, compact ? 5 : 10)
  if (wins.length === 0 && unlucky.length === 0 && !stats.lastWinner) return null

  return (
    <div className={compact ? 'mx-auto max-w-2xl' : 'mx-auto mt-8 max-w-3xl'}>
      {stats.lastWinner && (
        <p className="mb-4 flex items-center justify-center gap-1.5 text-sm text-slate-400">
          <Crown size={15} className="text-gold-400" />
          Last race winner:{' '}
          <span className="font-black text-gold-400">{stats.lastWinner.name}</span>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-surface-800 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Trophy size={13} className="text-gold-400" /> Leaderboard so far
          </p>
          {wins.length > 0 ? (
            <ol>
              {wins.map((player, i) => (
                <Row key={`${player.platform}:${player.name}`} rank={i + 1} player={player} value={player.wins} suffix="wins" />
              ))}
            </ol>
          ) : (
            <p className="py-2 text-sm text-slate-500">No wins recorded yet.</p>
          )}
        </div>
        <div className="rounded-xl border border-white/10 bg-surface-800 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Skull size={13} className="text-red-400" /> Most unlucky
          </p>
          {unlucky.length > 0 ? (
            <ol>
              {unlucky.map((player, i) => (
                <Row key={`${player.platform}:${player.name}`} rank={i + 1} player={player} value={player.joins} suffix="races, 0 wins" />
              ))}
            </ol>
          ) : (
            <p className="py-2 text-sm text-slate-500">Nobody&apos;s cursed yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
