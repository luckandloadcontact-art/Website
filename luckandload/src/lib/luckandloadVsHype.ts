// LuckAndLoad vs Hype: the running score shown on stream and in admin. Same shape as chatVs.ts.
// Types and the score summary only, so client components can import it.

export type LvhWinner = 'luckandload' | 'hype'

export type LvhResult = { id: string; winner: LvhWinner; playedOn: string }

export type LvhScore = {
  luckandload: number
  hype: number
  // Newest first.
  recent: LvhResult[]
  // Who has won the latest battles in a row, and how many.
  streak: { winner: LvhWinner; count: number } | null
}

/** Totals, the latest results and the current streak, from results sorted newest first. */
export function summarizeLvh(results: LvhResult[], recentCount = 5): LvhScore {
  const luckandload = results.filter(r => r.winner === 'luckandload').length
  let streak: LvhScore['streak'] = null
  if (results.length > 0) {
    const winner = results[0].winner
    let count = 0
    while (count < results.length && results[count].winner === winner) count++
    streak = { winner, count }
  }
  return {
    luckandload,
    hype: results.length - luckandload,
    recent: results.slice(0, recentCount),
    streak,
  }
}
