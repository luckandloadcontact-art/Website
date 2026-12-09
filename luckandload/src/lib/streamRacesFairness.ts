// Provably-fair RNG for Stream Races -- server-only (uses node:crypto), imported ONLY by the admin
// API route, never by the shared src/lib/streamRaces.ts (which is also bundled into client
// components, where node:crypto isn't available and the server seed must never be exposed anyway).
//
// How it proves the race wasn't rigged after the fact:
// 1. When entries open, we generate a random `serverSeed` and immediately publish its SHA-256
//    hash (`serverSeedHash`) -- a cryptographic commitment made BEFORE anyone has joined, so it
//    can't have been chosen to favor (or disfavor) whoever ends up joining.
// 2. The `serverSeed` itself stays hidden until entries close (see the public GET route, which
//    strips it from the response while phase is still 'open').
// 3. The moment "Start race" is pressed, the joined player list is locked in as the `clientSeed`
//    (see computeClientSeed in streamRaces.ts) and the real serverSeed is revealed. Anyone can now
//    hash the revealed serverSeed themselves and confirm it matches the hash shown before the
//    race -- proving it wasn't swapped out afterwards.
// 4. buildRace() in streamRaces.ts only ever calls the `pick(max)` function this module hands it
//    -- never Math.random or an unseeded source -- so the ENTIRE race outcome is a deterministic
//    function of {serverSeed, clientSeed, nonce}. Since streamRaces.ts is public (open-source repo
//    on GitHub), anyone can re-run buildRace() with the revealed values and get byte-for-byte the
//    same result, independent of us.
import { createHash, createHmac, randomBytes } from 'node:crypto'

export function generateServerSeed(): string {
  return randomBytes(32).toString('hex')
}

export function hashServerSeed(serverSeed: string): string {
  return createHash('sha256').update(serverSeed).digest('hex')
}

/** Deterministic, reproducible int-in-[0,max) generator from {serverSeed, context}. Standard
 * HMAC-counter construction (same family used by provably-fair casino games): each call pulls 4
 * fresh bytes from an HMAC-SHA256 stream keyed by serverSeed, refilling with the next counter
 * value whenever the current digest runs out. */
export function createSeededPick(serverSeed: string, context: string) {
  let counter = 0
  let buffer = Buffer.alloc(0)
  let offset = 0
  function nextByte(): number {
    if (offset >= buffer.length) {
      buffer = createHmac('sha256', serverSeed).update(`${context}:${counter}`).digest()
      counter++
      offset = 0
    }
    return buffer[offset++]
  }
  return function pick(max: number): number {
    const value = ((nextByte() << 24) | (nextByte() << 16) | (nextByte() << 8) | nextByte()) >>> 0
    return value % max
  }
}
