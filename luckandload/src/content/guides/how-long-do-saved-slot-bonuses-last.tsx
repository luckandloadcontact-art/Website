import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ListChecks } from 'lucide-react'
import {
  GuideDetails,
  GuideDetailsGroup,
  GuideH2,
  GuideH3,
  GuideInlineCta,
  GuideList,
  GuideP,
  JsonLd,
} from '@/components/guides/GuideContent'

const LINK = 'text-brand-400 hover:text-brand-300 underline underline-offset-2'
const SOURCE = 'text-brand-400 hover:text-brand-300 underline underline-offset-2'

// The six providers we hunt the most, checked against BonusTiime and Chips.gg (December 2026).
const MAIN_ROWS = [
  { provider: 'Hacksaw Gaming', time: 'Up to 24 hours' },
  { provider: 'Pragmatic Play', time: 'Around 7 days' },
  { provider: 'Nolimit City', time: '90 days, or 24 hours in crypto' },
  { provider: 'BGaming', time: 'Up to 7 days on Stake' },
  { provider: 'Push Gaming', time: '24 hours, or around 2 days' },
  { provider: 'Relax Gaming', time: '24 hours, or around 2 days' },
]

// The rest of the list, same sources as the main table (BonusTiime, Chips.gg, BonusHunt.fr, Stake).
const MORE_ROWS = [
  { provider: 'Amatic', time: 'About 2 days' },
  { provider: 'AvatarUX', time: 'Up to 24 hours' },
  { provider: 'Backseat Gaming', time: 'Up to 24 hours' },
  { provider: 'Betsoft', time: 'About 7 days' },
  { provider: 'Big Time Gaming', time: '24 hours, or 90 days' },
  { provider: 'Blueprint Gaming', time: 'Around 2 days' },
  { provider: 'Endorphina', time: 'Up to 7 days after disconnect' },
  { provider: 'Fantasma Games', time: 'Up to 24 hours' },
  { provider: 'GameArt', time: 'Around 2 days' },
  { provider: 'Gamomat', time: 'Around 7 days' },
  { provider: 'Habanero', time: 'Around 7 days' },
  { provider: 'NetEnt', time: 'Around 7 days' },
  { provider: "Play'n GO", time: 'Around 7 days' },
  { provider: 'Playtech', time: 'Around 7 days' },
  { provider: 'Print Studios', time: 'Up to 24 hours' },
  { provider: 'Quickspin', time: '24 hours, or 2 days' },
  { provider: 'Thunderkick', time: 'Around 7 days' },
  { provider: 'Titan Gaming / Twist Gaming', time: 'Stays open until played out' },
  { provider: 'Wazdan', time: 'Around 7 days' },
  { provider: 'Yggdrasil', time: 'Up to 24 hours' },
]

const FAQ = [
  {
    question: 'Can you save a slot bonus overnight?',
    answer:
      "Sometimes. If a game gives you 24 hours from the trigger, a bonus landed at 8 pm on Friday would reach that limit at 8 pm on Saturday. Check when the clock starts and whether the rule applies to your game and currency.",
  },
  {
    question: 'How do streamers save bonuses on slots?',
    answer:
      "On games that support it, we leave the slot once the feature has triggered, before starting the free spins. We add it to our hunt list and reopen the game later. Our tracker helps us remember what we've collected. The game itself has to save the round.",
  },
  {
    question: 'Do free spins from a casino promotion expire at the same time?',
    answer:
      'Promotional spins have their own claim and use deadlines in the offer terms. A saved bonus in this guide means a feature you’ve already triggered inside a slot. If you used promotional funds, check both sets of rules.',
  },
  {
    question: 'Can you save a bonus if you’re playing with a welcome bonus?',
    answer:
      'Check the wagering requirements and the casino’s terms first. Some offers restrict leaving a feature unfinished and returning after the promotion ends. A game can technically save your progress even when the promotion’s rules restrict doing so.',
  },
]

export default function HowLongDoSavedSlotBonusesLast() {
  return (
    <>
      <GuideP>
        How long do saved slot bonuses last? For most of the providers we come across on stream, published
        estimates range from 24 hours to around 7 days. A few slots can save a bonus for a lot longer than that.
      </GuideP>
      <GuideP>
        When we&apos;re doing a{' '}
        <Link href="/guides/what-is-a-bonus-hunt" className={LINK}>
          bonus hunt
        </Link>
        , we might land our first bonus five minutes into the stream and not open it until hours later. But what
        happens if we decide to continue the hunt tomorrow instead? That&apos;s when knowing the difference
        between Hacksaw Gaming, Pragmatic Play and Nolimit City becomes pretty important.
      </GuideP>

      <GuideH2 id="too-late">What happens if you don&apos;t open it in time?</GuideH2>
      <GuideP>
        In most cases, the round gets settled automatically, and the casino pays whatever it&apos;s worth straight
        into your balance, whether you&apos;re there to watch it or not. You don&apos;t lose the money just because
        you missed the deadline, you only lose the chance to see it play out live. If anything looks off, or you
        can&apos;t find the result in your history, you can always contact support with the round ID to check.
      </GuideP>
      <GuideP>
        Not every provider works that way, though. Titan Gaming and Twist Gaming are reported to hold a round
        open until it&apos;s actually played out, instead of settling it automatically the moment you leave.
      </GuideP>
      <GuideP>
        It works a little differently in a Hype.bet multiplayer room. If a bonus the room added money to gets
        left unopened, everyone&apos;s share of whatever it pays still lands straight in their own wallet, either
        the moment the bonus is actually opened or, if nobody gets to it in time, automatically after about 1 to
        7 days.
      </GuideP>

      <GuideH2 id="main-providers">How long do Hacksaw, Pragmatic Play and Nolimit City save bonuses?</GuideH2>
      <div className="mb-5 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[20rem] text-left text-sm">
          <thead className="border-b border-white/20 text-white">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Provider</th>
              <th scope="col" className="py-3 font-semibold">Reported save time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {MAIN_ROWS.map(row => (
              <tr key={row.provider}>
                <th scope="row" className="py-3 pr-4 font-normal">{row.provider}</th>
                <td className="py-3 font-semibold tabular-nums text-hype">{row.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <a
        href="#more-providers"
        className="group mb-6 flex max-w-xl items-center justify-between gap-4 rounded-xl border border-brand-400/30 bg-brand-400/5 px-5 py-4 transition-colors hover:border-brand-400/50 hover:bg-brand-400/10"
      >
        <span className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-400/15 text-brand-400">
            <ListChecks size={20} />
          </span>
          <span>
            <span className="block font-bold text-white">See the full list</span>
            <span className="block text-sm text-slate-400">25+ providers compared, further down this page</span>
          </span>
        </span>
        <ArrowDown size={18} className="shrink-0 text-brand-400 transition-transform group-hover:translate-y-1" />
      </a>

      <GuideH2 id="closing-a-slot">What happens if you close a slot during a bonus?</GuideH2>
      <GuideP>
        If the game saves your progress, reopening the same slot on the same casino account can take you back to
        the bonus. What you see depends on where you left the round.
      </GuideP>
      <div className="mb-6 grid gap-4 max-w-4xl sm:grid-cols-2">
        <figure>
          <Image
            src="/guides/le-bandit-round-interrupted.png"
            alt="Le Bandit by Hacksaw Gaming showing a 'Round Interrupted' prompt asking to replay the last round to see the result"
            width={1185}
            height={764}
            className="w-full rounded-xl border border-white/10"
          />
          <figcaption className="mt-2 text-xs text-slate-400">
            Le Bandit by Hacksaw Gaming: this is the prompt you get back to if a round didn&apos;t finish playing
            out before you closed the game.
          </figcaption>
        </figure>
        <figure className="hidden sm:block">
          <Image
            src="/guides/book-of-power-round-in-progress.png"
            alt="Book of Power by Relax Gaming showing a 'Game round in progress' prompt when reopening the game"
            width={1203}
            height={765}
            className="w-full rounded-xl border border-white/10"
          />
          <figcaption className="mt-2 text-xs text-slate-400">
            Book of Power by Relax Gaming: a different provider, a different wording, same idea. The game knows a
            round is still open and won&apos;t let you spin again until you clear it.
          </figcaption>
        </figure>
      </div>
      <GuideList>
        <li>
          <strong className="text-white">You landed the scatters and closed the game before the first free spin.</strong>{' '}
          This is what we mean by a saved bonus on stream. If the round is still open, you may come back to the
          feature&apos;s opening screen.
        </li>
        <li>
          <strong className="text-white">You lost connection halfway through the free spins.</strong> The game
          may resume from the last saved point. The reels you saw on screen can be a little behind what the game
          server recorded.
        </li>
        <li>
          <strong className="text-white">The game finished the round before you got back.</strong> You might
          land straight in the base game. Check your round history for the result and any payout.
        </li>
      </GuideList>
      <GuideP>
        <a href="https://static-stg.hacksawgaming.com/1562/1.42.1/gameinfoassets/templates/en-us/en-us-gameinfo.html" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          Hacksaw Gaming&apos;s own game information template
        </a>{' '}
        confirms interrupted rounds can be resumed in supported games. We couldn&apos;t find a single official
        expiry time in there that applies to every Hacksaw slot, which is why the 24-hour figure above is an
        estimate, not a guarantee.
      </GuideP>

      <GuideH3>How long does Hacksaw Gaming save bonuses?</GuideH3>
      <GuideP>
        Hacksaw Gaming bonuses are commonly reported to stay available for up to 24 hours. If you&apos;ve ever
        watched one of our bonus hunts, you&apos;ve probably seen us collect a handful of Hacksaw bonuses early
        in the stream and open them together later on.
      </GuideP>

      <GuideH3>How long does Pragmatic Play save bonuses?</GuideH3>
      <GuideP>
        Pragmatic Play bonuses are commonly reported to last around 7 days, considerably longer than
        Hacksaw&apos;s reported 24-hour window. We still wouldn&apos;t leave one sitting for a week without
        checking the game rules first.
      </GuideP>

      <GuideH3>How long does Nolimit City save bonuses?</GuideH3>
      <GuideP>
        Nolimit City is reported to save bonuses for up to 90 days, though that drops to around 24 hours if
        you&apos;re playing in crypto. It&apos;s one of the bigger gaps between providers on this list, and worth
        knowing if a Nolimit bonus is still sitting unopened from an earlier stream.
      </GuideP>

      <GuideP>
        These are published estimates, not a guaranteed rule for every game from these providers. The rules
        inside the version you&apos;re playing are the best place to check.
      </GuideP>

      <GuideH2 id="more-providers">Saved bonus times for more slot providers</GuideH2>
      <GuideP>
        Here&apos;s the full list we compared, covering more than 25 providers. Where sources disagreed, both
        figures are listed.
      </GuideP>
      <div className="mb-5 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left text-sm">
          <thead className="border-b border-white/20 text-white">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Provider</th>
              <th scope="col" className="py-3 font-semibold">Published estimate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {MORE_ROWS.map(row => (
              <tr key={row.provider}>
                <th scope="row" className="py-3 pr-4 font-normal">{row.provider}</th>
                <td className="py-3 tabular-nums">{row.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GuideP>
        If the estimates conflict, don&apos;t assume the longer one applies. Even the shorter figure isn&apos;t a
        guaranteed minimum.
      </GuideP>

      <GuideH2>Providers that don&apos;t save bonuses at all</GuideH2>
      <GuideP>
        Not every provider works for a bonus hunt in the first place. Red Tiger is the one that comes up most
        often: several bonus hunt trackers and guides list it as a provider that resolves the bonus the moment you
        leave the slot, rather than holding it open to replay later.{' '}
        <a href="https://help.chips.gg/en/articles/6160248-how-long-a-bonus-is-saved-if-i-close-the-slot" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          Chips.gg&apos;s own list
        </a>{' '}
        of providers that don&apos;t save bonuses also names Aristocrat, Booming Games, CT Gaming, ELK Studios,
        Felix Gaming, Fugaso, Igrosoft, Kajot, Kalamba, Konami, Mascot and Red Rake Gaming, and{' '}
        <a href="https://bonushunt.fr/en/bonus-hunt-suppliers/" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          BonusHunt.fr&apos;s supplier list
        </a>{' '}
        agrees on Red Tiger specifically.
      </GuideP>
      <GuideP>
        It&apos;s not necessarily that the win disappears. On Red Tiger,{' '}
        <a href="https://www.bigwinboard.com/bonus-hunt/" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          Bigwinboard reports
        </a>{' '}
        that the bonus is usually still paid out, you just never get to watch it happen, since it settles
        automatically the moment you close the game. Either way, there&apos;s nothing left to add to a hunt list,
        so we just don&apos;t collect on these providers to begin with.
      </GuideP>

      <GuideInlineCta title="Check a slot's own rules on Hype.bet before you leave a bonus">
        Every provider mentioned here is on Hype.bet, where the game rules and{' '}
        <Link href="/guides/does-rtp-matter" className="text-white underline underline-offset-2 hover:text-brand-200">
          RTP
        </Link>{' '}
        are easy to find without digging. Players under our code also get our monthly leaderboard on top.
      </GuideInlineCta>

      <GuideH2 id="faq">Questions about saving bonuses on a bonus hunt</GuideH2>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }}
      />
      <GuideDetailsGroup>
        {FAQ.map(item => (
          <GuideDetails key={item.question} summary={item.question}>
            <GuideP>{item.answer}</GuideP>
          </GuideDetails>
        ))}
      </GuideDetailsGroup>

      <GuideH2>How we handle it on stream</GuideH2>
      <GuideP>
        We usually collect and open all our bonuses in the same stream. The biggest debate is normally which one
        we&apos;re saving for last, and chat always has an opinion on that. On the rare occasion we leave one for
        the next stream, checking the deadline in the game rules first is non-negotiable.
      </GuideP>
    </>
  )
}
