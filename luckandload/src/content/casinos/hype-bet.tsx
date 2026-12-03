import Image from 'next/image'
import Link from 'next/link'
import { GuideDetails, GuideDetailsGroup, GuideH2, GuideH3, GuideList, GuideP } from '@/components/guides/GuideContent'
import { RtpCostChart } from '@/components/guides/RtpCostChart'

// Average cost of 1,000 spins at $1 on three RTP versions of Wanted Dead or a Wild.
const RTP_BARS = [
  { rtp: '96.38%', label: 'Top version', cost: 36 },
  { rtp: '92.33%', label: 'Lower version', cost: 77 },
  { rtp: '88.42%', label: 'Lowest version', cost: 116 },
]

const XP_RATES = [
  { games: 'Slots and sportsbook', xp: '1 XP' },
  { games: 'Roulette, live casino, crash and other games', xp: '0.05 XP' },
]

const UNLOCK_STEPS = [
  { xp: '1,250 XP', unlocks: '$25', total: '$25' },
  { xp: '2,500 XP', unlocks: '$25', total: '$50' },
  { xp: '3,750 XP', unlocks: '$25', total: '$75' },
  { xp: '5,000 XP', unlocks: '$25', total: '$100' },
]

const tableClass = 'mb-5 w-full max-w-xl text-left text-sm'
const headClass = 'border-b border-white/20 text-white'
const bodyClass = 'divide-y divide-white/10 text-slate-200'

export default function HypeBetReview({ playUrl }: { playUrl: string }) {
  return (
    <>
      <GuideH2>The welcome bonus: 100% RakeBoost and 100 free spins</GuideH2>
      <GuideP>
        Hype.bet&apos;s welcome bonus is called RakeBoost. Your first deposit is matched 100%, up to $500, and the bonus
        unlocks as you play instead of being locked behind wagering. It&apos;s released in four equal parts, at 25%, 50%,
        75% and 100% of the XP target, and every part you unlock can be withdrawn straight away. The Bonus Dashboard on
        Hype.bet shows how much you&apos;ve unlocked and how far you are from the next part.
      </GuideP>

      <GuideDetailsGroup>
      <GuideDetails summary="How the bonus unlocks: XP and an example">
      <GuideP>You earn XP automatically on every bet. The total you need is 50 times your bonus.</GuideP>
      <table className={tableClass}>
        <thead className={headClass}>
          <tr>
            <th scope="col" className="py-3 pr-4 font-semibold">Game type</th>
            <th scope="col" className="py-3 font-semibold">XP per $1 bet</th>
          </tr>
        </thead>
        <tbody className={bodyClass}>
          {XP_RATES.map(rate => (
            <tr key={rate.games}>
              <td className="py-3 pr-4">{rate.games}</td>
              <td className="py-3">{rate.xp}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <GuideP>Example: deposit $100 and you get a $100 bonus, with an XP target of 5,000 XP.</GuideP>
      <table className={tableClass}>
        <thead className={headClass}>
          <tr>
            <th scope="col" className="py-3 pr-4 font-semibold">XP earned</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Unlocks</th>
            <th scope="col" className="py-3 font-semibold">Unlocked in total</th>
          </tr>
        </thead>
        <tbody className={bodyClass}>
          {UNLOCK_STEPS.map(step => (
            <tr key={step.xp}>
              <td className="py-3 pr-4">{step.xp}</td>
              <td className="py-3 pr-4">{step.unlocks}</td>
              <td className="py-3">{step.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </GuideDetails>

      <GuideDetails summary="The 100 free spins">
      <GuideList>
        <li>For new players on their first deposit, with a minimum deposit of $20.</li>
        <li>Claim them within 24 hours of your deposit, or they expire.</li>
        <li>Winnings are paid as cash once all the spins are used, up to a maximum of $100.</li>
      </GuideList>
      </GuideDetails>

      <GuideDetails summary="Bonus terms">
      <GuideList>
        <li>
          Choose RakeBoost when you make your first deposit. If you pick &quot;No Bonus&quot;, it can&apos;t be added
          afterwards.
        </li>
        <li>There&apos;s one RakeBoost per person, household, IP address and payment method.</li>
        <li>
          The minimum withdrawal is $50, and you need at least 1,000 XP before winnings and bonus money can be
          withdrawn.
        </li>
        <li>Bonus money you haven&apos;t unlocked expires 30 days after you activate it. Money already released stays yours.</li>
        <li>Crypto deposits are converted to USD at the live rate when the transaction is confirmed.</li>
      </GuideList>
      </GuideDetails>
      </GuideDetailsGroup>

      <GuideH2>Hype Time: $25,000 every month, plus Hype Holiday this December</GuideH2>
      <div className="mb-5 flex flex-col gap-6 sm:flex-row sm:items-start">
        <a href={playUrl} target="_blank" rel="sponsored noopener noreferrer" className="shrink-0">
          <Image
            src="/casinos/hype-holiday-welcome-banner.png"
            alt="Hype Holiday: win up to $50,000 in cash drops plus a $25,000 leaderboard. New users get a 100% RakeBoost, 100 free spins and 10 Cash Draw tickets."
            width={820}
            height={1392}
            className="w-full max-w-[13rem] rounded-2xl"
          />
        </a>
        <div>
          <GuideP>
            Hype Time runs every month and ends on the last day of the month at 23:59 EST. There are two ways to win:
          </GuideP>
          <GuideList>
            <li>
              <strong className="text-white">The ticket draw.</strong> Every 1,000 XP you earn gives you a ticket, and
              every ticket is an entry. It&apos;s pure luck, so anyone can win. The main prize changes every month — this
              December it&apos;s the Hype Holiday Cash Drop, $50,000 given away across five live drops on Dec 7, 14, 21,
              28 and Jan 2.
            </li>
            <li>
              <strong className="text-white">$25,000 in cash.</strong> The top 10 players at the end of the month share a
              guaranteed $25,000.
            </li>
          </GuideList>
          <GuideP>
            New players also get 10 Cash Draw tickets when they deposit and claim all the welcome bonuses.
          </GuideP>
        </div>
      </div>

      <GuideH3>Double XP in our multiplayer rooms</GuideH3>
      <GuideP>
        During the campaign, slots played inside a multiplayer room earn 2 XP for every $1 instead of 1 XP on your own.
        Same game, same stake, twice the tickets. Join our room when we&apos;re live and you&apos;ll collect tickets twice
        as fast.
      </GuideP>
      <a href={playUrl} target="_blank" rel="sponsored noopener noreferrer" className="mb-5 block">
        <Image
          src="/casinos/hype-double-xp-rooms.png"
          alt="Campaign offer: double XP in multiplayer rooms. Every $1 on slots earns 2 XP in a room and 1 XP on your own."
          width={1184}
          height={286}
          className="w-full rounded-2xl"
        />
      </a>

      <GuideH2>Highest RTP on the games</GuideH2>
      <GuideP>
        RTP is the share of the money bet on a game that it pays back over time. Many slots come in several RTP versions,
        and each casino chooses which one to run. Hype.bet runs its slots on the highest RTP settings available, so you
        get the best possible odds on the same games. Wondering how much that matters?{' '}
        <Link href="/guides/does-rtp-matter" className="text-brand-400 underline underline-offset-2 hover:text-brand-300">
          Read our guide to why RTP matters
        </Link>
        .
      </GuideP>
      <RtpCostChart
        title="Wanted Dead or a Wild: average cost of 1,000 spins at $1"
        rows={RTP_BARS}
        caption="Same game, same bets. The casino picks the version. RTP versions from SlotCatalog; long-run averages, not a guarantee for any session."
      />
    </>
  )
}
