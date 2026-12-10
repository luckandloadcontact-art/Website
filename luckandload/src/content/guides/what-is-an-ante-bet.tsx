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
  { game: 'Epic SixSixSix (Hacksaw Gaming)', ante: '50x', note: 'We never turn this one on. The surcharge is just too high to be worth it.' },
  { game: 'Chaos Crew 3 (Hacksaw Gaming)', ante: '5x', note: 'Expensive enough that we often run it without ante, or drop the base bet to around $0.60 to afford it.' },
  { game: 'Most 3x/2x/1.5x ante slots (lots of Hacksaw titles)', ante: '1.5x–3x', note: 'Cheap enough that we usually just leave it on, unless we’re specifically running a No Ante hunt.' },
]

const FAQ = [
  {
    question: 'What does ante bet mean in slots?',
    answer:
      'Ante bet means paying extra on top of your normal spin in exchange for better odds at landing the bonus round, usually because an extra scatter symbol becomes more likely to appear. Some providers call the same thing Double Chance or Bonus Bet. It never guarantees a bonus, it just improves your chances of getting one.',
  },
  {
    question: 'Does ante bet change the RTP?',
    answer:
      'It depends on the game and provider. Some keep the same RTP across every betting mode, others shift it slightly with ante active, so check that slot’s own info panel to be sure. In our own experience the difference has been small enough that we don’t really factor it into our decision, we turn ante on or off based on cost and bonus hunt variety instead.',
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
        An ante bet is an extra cost added onto your normal spin, and in return the bonus round lands more often.
        That&apos;s basically what ante bet means: pay a bit more per spin, get a better shot at the bonus. Providers
        just call it different things. Pragmatic Play usually labels it Ante Bet, some games call it Double Chance,
        others go with Bonus Bet. It&apos;s the same idea under a different name, and it never guarantees you
        anything. It just nudges the odds your way.
      </GuideP>

      <GuideH2>Ante bet goes by a few different names</GuideH2>
      <GuideP>
        Pragmatic Play spells it out right in the game. You can see it below on Gates of Olympus 2500, where
        &quot;Ante Bet 3&quot; is active and costing 3x the normal bet.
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
        you&apos;re actually paying once ante is added in. That&apos;s easy to miss, and it means ante bet quietly
        shrinks the value of a good base game hit. Here&apos;s a real example from our own hunts.
      </GuideP>
      <GuideP>
        Le Bandit by Hacksaw Gaming runs a 3x ante bet. With it on, we&apos;d typically spin at a $0.60 base bet, so
        $1.80 total per spin. Land a 100x base game win there and it pays 100 × $0.60, which is $60. Turn the ante off,
        and that same $1.80 to $2 budget could go straight onto a $2 base bet instead. Hit that exact same 100x, and
        now it pays $200, because the multiplier is working on a bigger base bet.
      </GuideP>

      <GuideH2>Not every ante bet is worth the cost</GuideH2>
      <GuideP>
        How expensive the ante bet is varies wildly between slots, and that alone decides whether we use it. Here are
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

      <GuideH2>Ante bet vs. bonus buy: not the same thing</GuideH2>
      <GuideP>
        It&apos;s easy to lump these together since both cost extra for a shot at the bonus, but they work
        differently. A bonus buy is a flat, one-time fee that puts you straight into the bonus round, guaranteed,
        no spinning required. Ante bet is cheaper and ongoing: you pay a surcharge on every spin, and it only
        improves your odds of triggering the bonus naturally. It never guarantees one.
      </GuideP>

      <GuideH2>Super ante bets: better odds, but only for the biggest bonus</GuideH2>
      <GuideP>
        Some ante bets don&apos;t just improve your odds in general. They&apos;re built around the slot&apos;s
        strongest bonus tier specifically. Gates of Olympus 2500&apos;s ante bet is one of these: it improves your
        odds of landing Super spins. Slotmill&apos;s Reel Rampage takes it even further with a separate{' '}
        <strong className="text-white">Super Ante Bet</strong>, priced at 10x cost, that locks you into only being
        able to land the Super bonus, not the regular one at all. These are usually the priciest ante bets you&apos;ll
        run into, so we only reach for them now and then.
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
        , where the ante bet is switched off across the board for every bonus we collect. Part of it is just variety.
        When you hunt as much as we do, running the same format every single stream gets old fast. The other part is
        that it lets us spin at a noticeably higher base bet for the same money. Bonuses do take longer to trigger
        this way, so a No Ante hunt usually ends up with fewer bonuses on the list than a normal one. But as the math
        above shows, the base game spins along the way pay out more when they actually land.
      </GuideP>

      <GuideH2>Does ante bet actually change the RTP?</GuideH2>
      <GuideP>
        Sometimes, yes. Some providers run the exact same RTP across every betting mode, others shift it slightly
        once ante is active, and the only way to know for sure on a specific slot is to check its own info panel
        before you spin. In our own experience hunting across a lot of Hacksaw and Pragmatic Play titles, the gap
        we&apos;ve seen has been small enough that it doesn&apos;t really factor into whether we turn ante on, we
        decide that on cost and whatever format we&apos;re running that stream instead.
      </GuideP>
      <GuideP>
        It&apos;s also worth remembering that a bonus landing more often isn&apos;t automatically a better return.
        You&apos;re paying more per spin for those extra triggers, so a higher hit rate can still wash out once you
        account for the cost.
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
        Ante bet is a real trade-off, not a free upgrade. You get better bonus odds for a higher cost per spin, and
        that higher cost quietly eats into what your base game wins are worth. Whether it&apos;s worth paying depends
        entirely on the multiplier. A 1.5x or 2x ante is usually an easy yes for us. A 50x ante is an easy no. Check
        what a slot actually charges before you decide, the same way you&apos;d check{' '}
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
