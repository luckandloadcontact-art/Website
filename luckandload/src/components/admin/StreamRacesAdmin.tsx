'use client'

import { useCallback, useEffect, useState } from 'react'
import { Flag, Play, Shuffle, RotateCcw, Plus, X, Copy, ChevronDown, Ban } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { StreamRacesStage } from '@/components/overlay/StreamRacesStage'
import { StreamRacesLeaderboards } from '@/components/stream-races/StreamRacesLeaderboards'
import {
  EMPTY_STREAM_RACES, EMPTY_STREAM_RACES_STATS, GAMES, PLATFORM_COLORS, deriveRace,
  type StreamRacesGame, type StreamRacesResponse,
} from '@/lib/streamRaces'

// Admin tab for the Stream Races giveaway. Open entries, viewers join by typing the round's
// keyword in Kick/Twitch chat (via Streamer.bot -- see the setup panel below), then Start or
// Reroll the race live. The overlay (/overlay/stream-races) picks everything up within ~2 seconds.
export function StreamRacesAdmin() {
  const [state, setState] = useState<StreamRacesResponse | null>(null)
  const [offsetMs, setOffsetMs] = useState(0) // server clock minus this PC's clock
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [game, setGame] = useState<StreamRacesGame>('cargo')
  const [keyword, setKeyword] = useState('hype')
  const [setup, setSetup] = useState<{ joinUrl: string; secret: string | null; blacklist: string[] } | null>(null)
  const [showSetup, setShowSetup] = useState(false)
  const [blacklistInput, setBlacklistInput] = useState('')

  const load = useCallback(async () => {
    const res = await fetch('/api/stream-races', { cache: 'no-store' })
    if (!res.ok) {
      setFailed(true)
      return
    }
    setFailed(false)
    const data: StreamRacesResponse = await res.json()
    setOffsetMs(Date.parse(data.serverNow) - Date.now())
    setState(data)
  }, [])

  useEffect(() => {
    load()
    const poll = setInterval(load, 2_000) // players arrive live from chat, not just from our own actions
    return () => clearInterval(poll)
  }, [load])

  const loadSetup = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/stream-races', { cache: 'no-store' })
      if (res.ok) setSetup(await res.json())
    } catch {}
  }, [])

  useEffect(() => {
    loadSetup()
  }, [loadSetup])

  async function send(action: string, extra?: Record<string, unknown>) {
    setBusy(true)
    try {
      const res = await fetch('/api/admin/stream-races', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body?.error)
      await load()
      return true
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : 'Could not update Stream Races')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function sendBlacklist(action: 'blacklistAdd' | 'blacklistRemove', name: string) {
    setBusy(true)
    try {
      const res = await fetch('/api/admin/stream-races', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, name }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body?.error)
      // blacklistAdd can also drop the name from the current lobby, so refresh both.
      await Promise.all([loadSetup(), load()])
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : 'Could not update the blacklist')
    } finally {
      setBusy(false)
    }
  }

  if (failed) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-slate-400">
          Stream Races could not be loaded. Check that{' '}
          <code>supabase/migrations/013_overlay_state.sql</code> has been run.
        </CardContent>
      </Card>
    )
  }

  const phase = state?.phase ?? 'idle'
  const players = state?.players ?? []
  // Only used for the status label's wording below -- approximate (ticks on the ~2s poll, not a
  // live rAF loop like the embedded stage), since the precise live countdown is already shown
  // right there in the stage preview.
  const displayPhase = state ? deriveRace(state, Date.now() + offsetMs).displayPhase : 'idle'
  // Confirmed working in Streamer.bot v1.0.7: needs explicit References added (mscorlib.dll,
  // System.Net.Http.dll, System.dll, all from C:\Windows\Microsoft.NET\Framework64\v4.0.30319\)
  // since its inline C# editor doesn't auto-reference anything beyond the bare minimum. Detects
  // Twitch vs Kick from the trigger's own "_source" argument so one shared sub-action (on both
  // the Twitch and Kick Chat Message triggers) can tag each join with the right platform.
  const snippet = setup?.secret
    ? `using System;\nusing System.Net.Http;\nusing System.Text;\n\npublic class CPHInline\n{\n    private static readonly HttpClient client = new HttpClient();\n\n    public bool Execute()\n    {\n        CPH.TryGetArg("user", out string user);\n        CPH.TryGetArg("message", out string message);\n        CPH.TryGetArg("_source", out string source);\n        if (string.IsNullOrEmpty(user) || string.IsNullOrEmpty(message)) return true;\n\n        var platform = (source != null && source.ToLower().Contains("kick")) ? "kick" : "twitch";\n\n        try\n        {\n            var json = "{\\"username\\":\\"" + user.Replace("\\"", "") + "\\",\\"message\\":\\"" + message.Replace("\\"", "") + "\\",\\"platform\\":\\"" + platform + "\\"}";\n            var content = new StringContent(json, Encoding.UTF8, "application/json");\n            var request = new HttpRequestMessage(HttpMethod.Post, "${setup.joinUrl}") { Content = content };\n            request.Headers.Add("x-streamerbot-secret", "${setup.secret}");\n            client.SendAsync(request).Wait(3000);\n        }\n        catch\n        {\n            // Never let a network hiccup break other chat actions.\n        }\n\n        return true;\n    }\n}`
    : null

  return (
    <Card>
      <CardHeader>
        <h2 className="flex items-center gap-2 pb-0 font-semibold text-white">
          <Flag size={15} className="text-brand-500" />
          Stream Races
        </h2>
        <p className="pt-1 text-xs text-slate-500">
          Viewers type the keyword in Kick/Twitch chat to join. Capture this tab directly on
          stream (window/tab capture) to show the race -- no separate OBS source needed.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <StreamRacesStage
          state={state ?? EMPTY_STREAM_RACES}
          offsetMs={offsetMs}
          className="aspect-video w-full"
          lastWinner={state?.stats.lastWinner}
        />

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Round #{state?.id ?? 0} · {GAMES[state?.game ?? 'getaway'].title} · Keyword &quot;{state?.keyword ?? 'hype'}&quot;
          </p>
          <p className="mt-1 text-2xl font-black text-white">
            {phase === 'idle' && 'Not running'}
            {phase === 'open' && displayPhase === 'open' && `${players.length} joined — entries open`}
            {phase === 'open' && displayPhase === 'countdown' && 'Starting soon…'}
            {phase === 'running' && displayPhase === 'running' && 'Race running…'}
            {phase === 'running' && displayPhase === 'winner' && 'Race finished!'}
          </p>
          {state?.serverSeedHash && (
            <div className="mx-auto mt-3 max-w-xl space-y-1 rounded-lg border border-white/10 bg-surface-800 p-3 text-left font-mono text-[11px] text-slate-400">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Provably fair
              </p>
              <p className="break-all">Seed hash: {state.serverSeedHash}</p>
              {state.serverSeed ? (
                <>
                  <p className="break-all">Server seed: {state.serverSeed}</p>
                  <p className="break-all">Client seed: {state.clientSeed}</p>
                  <p className="font-sans text-slate-500">
                    Anyone can re-hash the server seed to confirm it matches the hash above, then
                    re-run <code>buildRace()</code> (public on GitHub) with these seeds to reproduce
                    this exact race.
                  </p>
                </>
              ) : (
                <p className="font-sans text-slate-500">
                  Seed committed before anyone joined. The real seed reveals once entries close.
                </p>
              )}
            </div>
          )}
        </div>

        <StreamRacesLeaderboards stats={state?.stats ?? EMPTY_STREAM_RACES_STATS} compact />
        <div className="text-center">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (window.confirm('Reset all Stream Races stats? This wipes the leaderboard and most-unlucky history for every player and can\'t be undone.')) {
                send('resetStats')
              }
            }}
            className="text-xs font-semibold text-slate-600 underline underline-offset-2 transition-colors hover:text-red-400 disabled:opacity-40"
          >
            Reset stats
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={busy || phase !== 'open'}
            onClick={() => send('addTestRacers')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-40"
          >
            <Plus size={14} /> Add test racers
          </button>
          <button
            type="button"
            disabled={busy || phase !== 'open' || players.length === 0 || !!state?.lockAt}
            onClick={() => send('start')}
            className="inline-flex items-center gap-2 rounded-xl bg-hype px-5 py-2.5 text-sm font-bold text-surface-950 transition-colors hover:bg-hype/85 disabled:opacity-40"
          >
            <Play size={15} /> {state?.lockAt ? 'Starting…' : 'Start race'}
          </button>
          <button
            type="button"
            disabled={busy || players.length === 0}
            onClick={() => send('reroll')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-40"
          >
            <Shuffle size={14} /> Reroll (same players)
          </button>
          <button
            type="button"
            disabled={busy || phase === 'idle'}
            onClick={() => send('reset')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-40"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        {players.length > 0 && (
          <div className="mx-auto max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Players ({players.length})</p>
            <ul className="flex flex-wrap gap-2">
              {players.map(({ name, platform }) => (
                <li
                  key={name}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-surface-800 py-1 pl-3 pr-1.5 text-sm"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: PLATFORM_COLORS[platform] }} />
                  <span style={{ color: PLATFORM_COLORS[platform] }}>{name}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => send('removePlayer', { name })}
                    className="rounded p-0.5 text-slate-500 transition-colors hover:text-red-400 disabled:opacity-40"
                    aria-label={`Remove ${name}`}
                  >
                    <X size={13} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mx-auto grid max-w-2xl gap-3 border-t border-white/10 pt-6 sm:grid-cols-[1fr_1fr_auto]">
          <label className="text-xs text-slate-400">
            Game
            <select
              value={game}
              onChange={e => setGame(e.target.value as StreamRacesGame)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-sm text-white focus:border-brand-500/50 focus:outline-none"
            >
              {Object.entries(GAMES).map(([key, g]) => (
                <option key={key} value={key}>{g.title}</option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Keyword
            <input
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              maxLength={30}
              placeholder="hype"
              className="mt-1 w-full rounded-lg border border-white/10 bg-surface-800 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-brand-500/50 focus:outline-none"
            />
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={() => send('open', { game, keyword })}
            className="mt-1 self-end rounded-xl bg-hype px-5 py-2.5 text-sm font-bold text-surface-950 transition-colors hover:bg-hype/85 disabled:opacity-40 sm:mt-0"
          >
            Open entries
          </button>
        </div>

        <div className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-surface-800 p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Ban size={14} className="text-red-400" /> Blacklist
          </p>
          <p className="mb-3 text-xs text-slate-500">
            Names here can never join (e.g. chat bots like Botrix). Persists across rounds/resets.
          </p>
          <form
            className="mb-3 flex gap-2"
            onSubmit={e => {
              e.preventDefault()
              const name = blacklistInput.trim()
              if (!name) return
              sendBlacklist('blacklistAdd', name)
              setBlacklistInput('')
            }}
          >
            <input
              value={blacklistInput}
              onChange={e => setBlacklistInput(e.target.value)}
              maxLength={50}
              placeholder="username"
              className="w-full rounded-lg border border-white/10 bg-surface-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-brand-500/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !blacklistInput.trim()}
              className="shrink-0 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-40"
            >
              Add
            </button>
          </form>
          {setup?.blacklist && setup.blacklist.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {setup.blacklist.map(name => (
                <li
                  key={name}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-surface-950 py-1 pl-3 pr-1.5 text-sm text-red-300"
                >
                  {name}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => sendBlacklist('blacklistRemove', name)}
                    className="rounded p-0.5 text-slate-500 transition-colors hover:text-red-400 disabled:opacity-40"
                    aria-label={`Remove ${name} from blacklist`}
                  >
                    <X size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-surface-800">
          <button
            type="button"
            onClick={() => setShowSetup(v => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-white"
          >
            Streamer.bot setup
            <ChevronDown size={15} className={`transition-transform ${showSetup ? 'rotate-180' : ''}`} />
          </button>
          {showSetup && (
            <div className="space-y-3 border-t border-white/10 px-4 py-4 text-xs text-slate-400">
              {!setup?.secret ? (
                <p className="text-amber-300">
                  <code>STREAMERBOT_SECRET</code> isn&apos;t set in Vercel yet — add it as an environment
                  variable (any random string) before using this.
                </p>
              ) : (
                <>
                  <p>
                    On the Action you already have (Kick → Chat → Chat Message, Twitch → Chat → Chat Message),
                    add one new <strong>&quot;Execute C# Code (Inline)&quot;</strong> sub-action at the end, paste
                    this in, and confirm the argument names below match what you see under that trigger&apos;s
                    Arguments tab (usually <code>user</code> and <code>message</code>, but it can vary by version
                    — if joins don&apos;t show up, this is the first thing to check).
                  </p>
                  <div className="relative">
                    <pre className="max-h-64 overflow-auto rounded-lg bg-surface-950 p-3 text-[11px] leading-5 text-slate-300">
                      {snippet}
                    </pre>
                    <button
                      type="button"
                      onClick={() => {
                        if (snippet) {
                          navigator.clipboard.writeText(snippet)
                          toast.success('Copied')
                        }
                      }}
                      className="absolute right-2 top-2 flex items-center gap-1 rounded-lg border border-white/15 bg-surface-800 px-2 py-1 text-[11px] text-white hover:bg-white/5"
                    >
                      <Copy size={12} /> Copy
                    </button>
                  </div>
                  <p>
                    Recommend forwarding every chat message unconditionally (no &quot;contains hype&quot;
                    filtering in Streamer.bot) — the keyword check happens on our end, so changing the
                    keyword above never requires touching Streamer.bot.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
