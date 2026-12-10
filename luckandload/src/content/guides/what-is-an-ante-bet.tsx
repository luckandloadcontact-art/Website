import Image from 'next/image'
import Link from 'next/link'
import {
  GuideDetails,
  GuideDetailsGroup,
  GuideH2,
  GuideInlineCta,
  GuideP,
  JsonLd,
} from '@/components/guides/GuideContent'

const LINK = 'text-brand-400 hover:text-brand-300 underline underline-offset-2'

// Our own numbers from streaming (Kristian, December 2026).
const EXAMPLES = [
  { game: 'Epic SixSixSix (Hacksaw Gaming)', ante: '50x', note: 'We never turn this one on — the surcharge is just too high to be worth it.' },
  { game: 'Chaos Crew 3 (Hacksaw Gaming)', ante: '5x', note: 'Expensive enough that we often run it without ante, or drop the base bet to around $0.60 to afford it.' },
  { game: 'Most 3x/2x/1.5x ante slots (lots of Hacksaw titles)', ante: '1.5x–3x', note: 'Cheap enough that we usually just leave it on, unless we’re specifically running a No Ante hunt.' },
]

const FAQ = [
  {
    question: 'What is an ante bet in slots?',
    answer:
      'An ante bet (also called Double Chance, Bonus Bet or similar depending on the provider) is an optional extra cost per spin that increases your chance of landing the bonus round, usually by making an extra scatter symbol more likely to appear. You pay more per spin in exchange for the bonus triggering more often.',
  },
  {
    question: 'Does ante bet change the RTP?',
    answer:
      'In our own experience, the difference is small enough that we don’t really factor it into our decision to use it or not. We turn ante on or off based on cost and bonus hunt variety, not RTP.',
  },
  {
    question: 'What is a Super Ante Bet?',
    answer:
      'A stronger version of the regular ante bet that only unlocks the slot’s biggest bonus tier. Slotmill’s Reel Rampage, for example, has a Super Ante Bet at 10x cost that means you can only land the Super bonus, not the regular one.',
  },
  {
    question: 'Should I always use the ante bet?',
    answer:
      'No. It depends entirely on how expensive it is on that particular slot. Epic SixSixSix by Hacksaw Gaming has a 50x ante bet, which we never use, while a lot of Hacksaw’s other slots only charge 1.5x to 3x, which we’re usually happy to leave on.',
  },
  {
    question: 'What is a No Ante Bonus Hunt?',
    answer:
      'One of the hunt formats we run on stream: every bonus is collected with the ante bet turned off. Bonuses take longer to trigger, but each spin costs less, so we can spin for longer and play a bigger base bet for the same budget.',
  },
]

export default function WhatIsAnAnteBet() {
  return (
    <>
      <GuideP>
        An ante bet is an optional extra cost per spin — usually called Ante Bet, Double Chance or Bonus Bet depending
        on the provider — that makes the bonus round trigger more often. You pay more to spin, and in return an extra
        scatter symbol (or similar) becomes more likely to land. It doesn&apos;t guarantee a bonus, it just improves the
        odds.
      </GuideP>

      <GuideH2>Different names, same basic idea</GuideH2>
      <GuideP>
        Providers brand this feature differently, but they all work the same way underneath: pay a percentage more per
        spin, get better bonus odds. Pragmatic Play labels it &quot;Ante Bet&quot; right in the game, as you can see
        below on Gates of Olympus 2500, where it&apos;s active at a 3x cost multiplier.
      </GuideP>
      <figure className="mb-6 max-w-3xl">
        <Image
          src="/guides/gates-olympus-2500-ante-bet.png"
          alt="Gates of Olympus 2500 by Pragmatic Play with Ante Bet 3 active, shown in a panel on the left side of the game"
          width={1197}
          height={771}
          className="w-full rounded-xl border border-white/10"
        />
        <figcaption className="mt-2 text-xs text-slate-400">
          Gates of Olympus 2500: the &quot;Ante Bet 3&quot; panel on the left shows it&apos;s active, at 3x the base cost.
        </figcaption>
      </figure>

      <GuideH2>Base bet vs. total bet: why it matters for your wins</GuideH2>
      <GuideP>
        Slot wins are almost always a multiple of your <strong className="text-white">base bet</strong>, not the total
        you&apos;re actually paying per spin with ante included. That means ante bet quietly waters down what a good
        base-game hit is worth. Here&apos;s a real example from our own hunts:
      </GuideP>
      <GuideP>
        Le Bandit by Hacksaw Gaming has a 3x ante bet. With it on, we&apos;d typically spin at a $0.60 base bet ($1.80
        total per spin). Land a 100x base-game win, and that pays 100 × $0.60 = $60. With the ante turned off, that same
        roughly $1.80-$2 budget could instead go on a $2 base bet — so the exact same 100x hit would pay $200 instead of
        $60, because the multiplier now applies to a bigger base bet.
      </GuideP>

      <GuideH2>Not every ante bet is worth the cost</GuideH2>
      <GuideP>
        How expensive the ante bet is varies wildly between slots, and that alone decides whether we use it. These are
        three real examples from games we play:
      </GuideP>
      <div className="mb-5 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="border-b border-white/20 text-white">
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold">Slot</th>
              <th scope="col" className="py-3 pr-4 font-semibold">Ante cost</th>
              <th scope="col" className="py-3 font-semibold">What we do</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {EXAMPLES.map(row => (
              <tr key={row.game}>
                <th scope="row" className="py-3 pr-4 font-normal">{row.game}</th>
                <td className="py-3 pr-4 font-semibold tabular-nums text-hype">{row.ante}</td>
                <td className="py-3 text-slate-300">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <GuideH2>Super ante bets: better odds, but only for the biggest bonus</GuideH2>
      <GuideP>
        Some ante bets don&apos;t just improve your general bonus odds — they target the slot&apos;s strongest bonus
        tier specifically. Gates of Olympus 2500&apos;s ante bet, for example, improves your odds of landing Super
        spins. Slotmill&apos;s Reel Rampage goes a step further with a dedicated{' '}
        <strong className="text-white">Super Ante Bet</strong>, at 10x cost, which means you can only land the Super
        bonus — not the regular one at all. These tend to be the most expensive ante bets you&apos;ll come across, so
        we only reach for them occasionally.
      </GuideP>

      <GuideInlineCta title="Check the ante bet and RTP yourself on Hype.bet">
        Every slot mentioned here is on Hype.bet, where the RTP is always listed under the game name. Players under our
        code also get our monthly leaderboard on top.
      </GuideInlineCta>

      <GuideH2>Why we sometimes turn it off entirely</GuideH2>
      <GuideP>
        One of the bonus hunt formats we run on stream is a{' '}
        <Link href="/guides/what-is-a-bonus-hunt" className={LINK}>
          No Ante Bonushunt
        </Link>
        , where every bonus is collected with the ante bet switched off across the board. We do this partly for
        variety — when you hunt as much as we do, running the same format every stream gets repetitive — and partly
        because it lets us spin at a noticeably higher base bet for the same budget. The trade-off is that bonuses
        take longer to trigger, so a No Ante hunt usually ends up with fewer bonuses on the list than a normal one. As
        the math above shows, the base-game spins along the way are worth more when they do land.
      </GuideP>

      <GuideH2>Does ante bet actually change the RTP?</GuideH2>
      <GuideP>
        In our own experience, the difference is small enough that it&apos;s not something we think about much. We
        decide whether to use the ante bet based on how expensive it is and what format we&apos;re running, not based
        on chasing a slightly different RTP number. If that changes, we&apos;ll update this.
      </GuideP>

      <GuideH2>Questions about ante bet</GuideH2>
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

      <GuideH2>Our take</GuideH2>
      <GuideP>
        Ante bet is a real trade-off, not an automatic upgrade: better bonus odds for a higher cost per spin that also
        quietly reduces what your base-game wins are worth. Whether it&apos;s worth it depends entirely on the
        multiplier — a 1.5x or 2x ante is usually an easy yes, a 50x ante is an easy no. Check what the slot
        charges before you decide, the same way you&apos;d check{' '}
        <Link href="/guides/does-rtp-matter" className={LINK}>
          which RTP version a casino is running
        </Link>
        .
      </GuideP>
      <GuideP>
        Whatever you play, set a budget before you start and stop when you hit it. If gambling stops being fun,{' '}
        <Link href="/responsible-gambling" className={LINK}>
          there&apos;s free help available
        </Link>
        .
      </GuideP>
    </>
  )
}
