import Image from 'next/image'
import Link from 'next/link'
import {
  GuideDetails,
  GuideDetailsGroup,
  GuideH2,
  GuideInlineCta,
  GuideList,
  GuideP,
  JsonLd,
} from '@/components/guides/GuideContent'

const LINK = 'text-brand-400 hover:text-brand-300 underline underline-offset-2'
const SOURCE = 'text-brand-400 hover:text-brand-300 underline underline-offset-2'

// The six providers we hunt the most, checked against BonusTiime and Chips.gg (December 2026).
const MAIN_ROWS = [
  { provider: 'Hacksaw Gaming', time: 'Up to 24 hours', note: 'BonusTiime and Chips.gg both list a day.' },
  { provider: 'Pragmatic Play', time: 'Around 7 days', note: 'Chips.gg and BonusHunt.fr list a week. BonusTiime lists 48 hours or more without an exact deadline.' },
  { provider: 'Nolimit City', time: '90 days, or 24 hours in crypto', note: 'The San Quentin xWays rules give a separate deadline for crypto play.' },
  { provider: 'BGaming', time: 'Up to 7 days on Stake', note: 'After a disconnect. Other lists give 24 to 48 hours. Check your casino.' },
  { provider: 'Push Gaming', time: '24 hours, or around 2 days', note: 'BonusTiime and Chips.gg disagree.' },
  { provider: 'Relax Gaming', time: '24 hours, or around 2 days', note: 'BonusTiime and BonusHunt.fr disagree.' },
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
        Many slots save a triggered bonus for a day or more, but the exact time varies by provider, game and
        casino. The estimates we found were up to 24 hours for Hacksaw Gaming and around 7 days for Pragmatic
        Play. With Nolimit City, even the currency you play in can change the deadline.
      </GuideP>
      <GuideP>
        On a{' '}
        <Link href="/guides/what-is-a-bonus-hunt" className={LINK}>
          bonus hunt
        </Link>
        , we might collect a bonus in the first ten minutes of the stream and leave it until the very end. We
        like saving the wildest ones for last. But what if we finish the stream and want to open that same bonus
        tomorrow? That&apos;s where we&apos;d check the rules for the individual slot. Here&apos;s why.
      </GuideP>

      <GuideH2 id="too-late">What happens if you don&apos;t open it in time?</GuideH2>
      <GuideP>
        Missing the deadline doesn&apos;t usually mean the game quietly deletes your winnings. Providers describe
        some form of automatic settlement: the round resolves on its own using the game&apos;s normal rules, and
        whatever it pays lands in your balance even though you never watched it happen. What you actually lose is
        the chance to watch it live, and any manual choices the bonus would have let you make, not necessarily the
        money itself.
      </GuideP>
      <GuideP>
        So don&apos;t assume a bonus is gone just because it&apos;s no longer sitting there waiting for you. Check
        your round history and balance history first. If you can&apos;t find a record of what happened, that&apos;s
        when it&apos;s worth contacting support with the round ID, not placing another bet to test it.
      </GuideP>

      <GuideH2 id="main-providers">How long do Hacksaw, Pragmatic Play and Nolimit City save bonuses?</GuideH2>
      <div className="mb-5 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="border-b border-white/20 text-white">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Provider</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Reported save time</th>
              <th scope="col" className="py-3 font-semibold">Where the number comes from</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {MAIN_ROWS.map(row => (
              <tr key={row.provider}>
                <th scope="row" className="py-3 pr-4 font-normal">{row.provider}</th>
                <td className="py-3 pr-4 font-semibold tabular-nums text-hype">{row.time}</td>
                <td className="py-3 text-slate-400">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GuideP>
        These are published estimates and specific examples. We couldn&apos;t verify a single deadline that
        applies to every game from any of these providers. The rules inside the version you&apos;re playing are
        the best place to check.{' '}
        <a href="#more-providers" className={LINK}>
          See the full list of 25+ providers further down the page.
        </a>
      </GuideP>

      <GuideH2 id="closing-a-slot">What happens if you close a slot during a bonus?</GuideH2>
      <GuideP>
        If the game saves your progress, reopening the same slot on the same casino account can take you back to
        the bonus. What you see depends on where you left the round.
      </GuideP>
      <figure className="mb-6 max-w-2xl">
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
          Hacksaw Gaming&apos;s game information template
        </a>{' '}
        makes the distinction clear. It describes resuming interrupted rounds and reviewing completed ones in your
        history. It leaves the actual payout period as a variable, so it doesn&apos;t establish a 24-hour rule
        across all Hacksaw slots.
      </GuideP>

      <GuideH2>Why you&apos;ll see 180 days listed for Nolimit City</GuideH2>
      <GuideP>
        Look up how long Nolimit City saves bonuses and you&apos;ll find 180 days in both the{' '}
        <a href="https://help.chips.gg/en/articles/6160248-how-long-a-bonus-is-saved-if-i-close-the-slot" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          Chips.gg list
        </a>{' '}
        and the{' '}
        <a href="https://bonushunt.fr/fournisseurs-bonus-hunt/" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          BonusHunt.fr table
        </a>
        . We wouldn&apos;t plan a hunt around that number.
      </GuideP>
      <GuideP>
        Take{' '}
        <a href="https://cms.rationalcdn.com/v3/assets/blteecf9626d9a38b03/blt937caa4620e021c5/67c98270809db05cccb55a8a/SanQuentin.pdf#page=2" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          San Quentin xWays
        </a>
        . Page 2 of the game&apos;s help file says unfinished rounds close after 90 days. Turn to page 3 and
        there&apos;s a separate rule for cryptocurrency. Unfinished rounds reset after <strong className="text-white">24 hours</strong>,
        and any wins already accumulated are paid out. That&apos;s quite a difference if you land a bonus on
        Friday evening and want to show it on Sunday&apos;s stream.
      </GuideP>

      <GuideH2 id="more-providers">Saved bonus times for more slot providers</GuideH2>
      <GuideP>
        The full list we compared, built from{' '}
        <a href="https://bonustiime.com/bonus-hunt-tracker/" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          BonusTiime&apos;s tracker
        </a>
        , the Chips.gg and BonusHunt.fr provider lists, and{' '}
        <a href="https://help.stake.com/en/articles/4993617-which-casino-games-save-bonuses-and-free-spins" target="_blank" rel="noopener noreferrer" className={SOURCE}>
          Stake&apos;s help centre
        </a>{' '}
        for the disconnect-specific rows. Where sources disagreed, both figures are listed.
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
        Every provider mentioned here is on Hype.bet, where the game rules and RTP are easy to find without
        digging. Players under our code also get our monthly leaderboard on top.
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
        For a normal LuckAndLoad hunt, we collect and open the bonuses in the same stream. If we&apos;re deciding
        which one to leave until last, we&apos;ll happily debate that with chat. If we&apos;re talking about
        leaving one until the next stream, we want to see the deadline in the game rules first. Check{' '}
        <Link href="/guides/wagering-requirements" className={LINK}>
          wagering requirements
        </Link>{' '}
        the same way before you carry a bonus from a welcome offer into a new session.
      </GuideP>
    </>
  )
}
