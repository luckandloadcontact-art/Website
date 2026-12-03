import Image from 'next/image'
import Link from 'next/link'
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
import { RoomSplit } from '@/components/guides/RoomSplit'
import { publishedGuideHref } from '@/lib/guides'

const AT_A_GLANCE = [
  { label: 'Best for', value: 'Slots, and playing together with streamers and friends' },
  { label: 'Stand-out feature', value: 'Multiplayer rooms' },
  { label: 'Welcome offer', value: '100% RakeBoost up to $500 + 100 free spins + 10 Cash Draw tickets' },
  { label: 'Payments', value: 'Crypto and Interac' },
  { label: 'License', value: 'Curaçao (BlackSands B.V.)' },
  { label: 'Our code', value: 'LuckAndLoad' },
]

// Withdrawals on Hype.bet, from our own experience (November 2026).
const WITHDRAWAL_FACTS = [
  { label: 'Crypto withdrawal time', value: 'Usually under 20 minutes for us (Bitcoin and Ethereum)' },
  { label: 'Interac', value: 'Available for Canadian players. One player on Trustpilot got paid in under an hour' },
  { label: 'Minimum withdrawal', value: '$50' },
  { label: 'Before you can withdraw winnings', value: 'At least 1,000 XP (about $1,000 in bets on slots)' },
  { label: 'ID check', value: 'Can be asked for before a withdrawal; quick in our experience' },
  { label: 'Withdrawal fees', value: 'Free withdrawals are one of the loyalty program rewards' },
]

const LINK = 'text-brand-400 hover:text-brand-300 underline underline-offset-2'

// Short answers to what people ask about Hype.bet. Also sent to Google as FAQPage data. The bonus
// code questions live on /casinos/hype-bet, so the two pages don't compete.
const FAQ = [
  {
    question: 'Is Hype.bet a good casino?',
    answer:
      'For slots, and for playing together with other people, it is the best casino we have found. We have streamed there almost every week for more than a year. The main downsides are the Curaçao license and a welcome bonus that is built for slot players.',
  },
  {
    question: 'What are Hype.bet multiplayer rooms?',
    answer:
      'A host opens a room and plays the slots, and other players join by adding money to a shared pool. Every win and loss is split by each player’s share of the pool, and you can join or leave between spins. Rooms are for casino games only, not sports betting.',
  },
  {
    question: 'Does Hype.bet run the highest RTP versions?',
    answer:
      'Yes. Many slots come in several RTP versions, and Hype.bet runs the highest one available. On Wanted Dead or a Wild that means 96.38% instead of as low as 88.42% at some other casinos.',
  },
  {
    question: 'What payment methods does Hype.bet accept?',
    answer:
      'Crypto and Interac. We use crypto, mostly Bitcoin and Ethereum. Crypto deposits are converted to USD at the live rate.',
  },
  {
    question: 'How long do Hype.bet withdrawals take?',
    answer:
      'Our crypto withdrawals usually arrive in under 20 minutes, and players under our code tell us the same. The minimum withdrawal is $50. Hype.bet can ask for ID before you withdraw, so verify your account early.',
  },
]

// Twitch clip of us hitting the $2,500 top prize on the room wheel.
const WHEEL_CLIP = 'CrypticAgileHornetRlyTho-YHODuBcN_2XKf3iN'

export default function HypeBetReview() {
  // Links to the multiplayer guide from its publish day; the page revalidates hourly.
  const multiplayerHref = publishedGuideHref('multiplayer-casino')
  return (
    <>
      <GuideP>
        We&apos;ve streamed on Hype.bet almost every week for more than a year, and this Hype.bet review is based on
        those hours. For playing slots with other people, it&apos;s the best casino we&apos;ve found. The games run on
        the highest RTP versions and the rewards are generous. It isn&apos;t perfect, and the downsides are further down.
      </GuideP>

      <div className="mb-5 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left text-sm">
          <tbody className="divide-y divide-white/10 text-slate-200">
            {AT_A_GLANCE.map(row => (
              <tr key={row.label}>
                <th scope="row" className="w-44 py-3 pr-4 align-top font-normal text-slate-400">{row.label}</th>
                <td className="py-3">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <GuideH2>Multiplayer rooms: why we picked Hype.bet</GuideH2>
      <GuideP>
        A host opens a room and plays the slots, and anyone can join by adding money to a shared pool. Every win and
        loss is split by each player&apos;s share of the pool, and you can join or leave between spins.
      </GuideP>
      <GuideP>
        The room is the reason we started streaming so much. Viewers are part of our session instead of watching it,
        when it goes well and when it doesn&apos;t. We haven&apos;t found anything like it on other casinos.
        {multiplayerHref && (
          <>
            {' '}
            <Link href={multiplayerHref} className={LINK}>
              How multiplayer rooms work, step by step
            </Link>
            .
          </>
        )}
      </GuideP>
      <RoomSplit />

      <GuideH2>Games and RTP</GuideH2>
      <GuideP>
        The slot library has the studios we play the most in{' '}
        <Link href="/guides/what-is-a-bonus-hunt" className={LINK}>
          our bonus hunts
        </Link>
        , like Hacksaw Gaming, Nolimit City and Pragmatic Play, along
        with live casino, table games, crash games and a sportsbook. The bigger point for us is RTP. Many slots come in
        several versions, and the casino picks which one to run. Hype.bet runs the highest versions available, which on
        a slot like Wanted Dead or a Wild means 96.38% instead of as low as 88.42%.{' '}
        <Link href="/guides/does-rtp-matter" className={LINK}>
          What that difference costs you
        </Link>
        .
      </GuideP>

      <GuideH2>Bonuses and rewards</GuideH2>
      {/* Both bonus sections sit beside the image, which shows the welcome offer and Hype Time together. */}
      <div className="mb-5 flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <GuideH3>The welcome bonus</GuideH3>
          <GuideP>
            New players get a 100% RakeBoost up to $500 on their first deposit, plus 100 free spins and 10 Hype Holiday
            Cash Draw tickets. Instead of{' '}
            <Link href="/guides/wagering-requirements" className={LINK}>
              wagering requirements
            </Link>
            , the bonus unlocks in four parts as you earn XP, and each part can be withdrawn as soon as it unlocks. It suits
            slot players best, since slots earn XP 20 times faster than table games. The full terms are on our{' '}
            <Link href="/casinos/hype-bet" className={LINK}>
              Hype.bet welcome offer page
            </Link>
            .
          </GuideP>
          <GuideH3>Hype Time and loyalty</GuideH3>
          <GuideP>
            Every month there&apos;s Hype Time: every 1,000 XP gives you a ticket, and the top 10 players share a
            guaranteed $25,000. The main prize changes monthly — this December it&apos;s the Hype Holiday Cash Drop,
            $50,000 given away across five live drops on Dec 7, 14, 21, 28 and Jan 2.
          </GuideP>
          <GuideP>
            On top of that, the loyalty program lets you swap points for bonuses, weekly rakeback and free withdrawals.
            Players under our code also compete on our{' '}
            <Link href="/leaderboard" className={LINK}>
              monthly leaderboard
            </Link>
            , with $1,000 in prizes.
          </GuideP>
        </div>
        <figure className="mx-auto w-full max-w-[12rem] shrink-0 sm:mt-8">
          <Image
            src="/casinos/hype-holiday-welcome-banner.png"
            alt="Hype.bet's welcome offer and Hype Holiday: win up to $50,000 in cash drops plus a $25,000 leaderboard"
            width={820}
            height={1392}
            className="w-full rounded-xl border border-white/10"
          />
          <figcaption className="mt-2 text-xs leading-5 text-slate-400">The welcome offer and Hype Time on Hype.bet.</figcaption>
        </figure>
      </div>

      <GuideH2>The room wheel: up to $2,500 for our players</GuideH2>
      <GuideP>
        At least once a month, often on the same day we pay out the leaderboard, we spin a wheel in our room with a top
        prize of $2,500. A wheel costs $350, and we buy them with cash or with points the room earns from wagering.
      </GuideP>
      <GuideP>
        Whatever the wheel lands on is split between the players who have wagered in the room, based on how much each of
        them wagered. We don&apos;t take a cut. The prizes vary, and we&apos;ve hit the $2,500 top prize more than three
        times. In our first year, the wheels paid out more than $10,000 to our players. This clip is one of the top
        prizes:
      </GuideP>
      <figure className="mb-6 max-w-3xl">
        <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-black">
          <iframe
            src={`https://clips.twitch.tv/embed?clip=${WHEEL_CLIP}&parent=luckandloadtv.com&parent=www.luckandloadtv.com&autoplay=false`}
            title="LuckAndLoadTV hitting the $2,500 top prize on the room wheel"
            className="h-full w-full"
            loading="lazy"
            allowFullScreen
          />
        </div>
        <figcaption className="mt-2 text-xs leading-5 text-slate-400">
          Hitting the $2,500 top prize on the room wheel, live on stream.{' '}
          <a href={`https://www.twitch.tv/luckandloadtv/clip/${WHEEL_CLIP}`} target="_blank" rel="noopener noreferrer" className={LINK}>
            Watch on Twitch
          </a>
        </figcaption>
      </figure>

      <GuideInlineCta
        title="Try Hype.bet through our link"
        secondary={{ href: '/casinos/hype-bet', label: 'See the welcome offer' }}
      >
        Sign up through our link to get the welcome offer and a spot on our leaderboard, then join our multiplayer room
        the next time we&apos;re live.
      </GuideInlineCta>

      <GuideH2 id="withdrawals">Deposits and withdrawal times</GuideH2>
      <GuideP>
        You can pay with crypto or Interac. We use crypto, mostly Bitcoin and Ethereum, and our withdrawals usually
        arrive in under 20 minutes. Players under our code tell us the same. Crypto deposits are converted to USD at the
        live rate.
      </GuideP>
      <figure className="mb-5 max-w-3xl">
        <Image
          src="/guides/hype-withdrawals.png"
          alt="Two completed Bitcoin withdrawals from Hype.bet on October 21, 2026, of $1,082.88 and $1,083.70"
          width={1514}
          height={254}
          className="w-full rounded-xl border border-white/10"
        />
        <figcaption className="mt-2 text-xs leading-5 text-slate-400">
          Two of our own Bitcoin withdrawals from October, one each. Transaction IDs are hidden.
        </figcaption>
      </figure>
      <div className="mb-5 max-w-3xl overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left text-sm">
          <tbody className="divide-y divide-white/10 text-slate-200">
            {WITHDRAWAL_FACTS.map(row => (
              <tr key={row.label}>
                <th scope="row" className="w-52 py-3 pr-4 align-top font-normal text-slate-400">{row.label}</th>
                <td className="py-3">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GuideP>To get paid without delays, this is what we do and what we tell players under our code:</GuideP>
      <GuideList>
        <li>
          <strong className="text-white">Verify your account early.</strong> Hype.bet can ask for ID before a
          withdrawal. In our experience it&apos;s quick, and it mostly happens when something about an account looks
          unusual.
        </li>
        <li>
          <strong className="text-white">Withdraw the way you deposited.</strong> Sticking to one payment method, and
          not changing your email right before a withdrawal, avoids extra checks.
        </li>
        <li>
          <strong className="text-white">Check the bonus terms first.</strong> If you took the welcome bonus, only the
          parts you&apos;ve unlocked with XP can be withdrawn.
        </li>
      </GuideList>
      <GuideP>
        Most complaints we see online are about ID checks and closed accounts.{' '}
        <Link href="/guides/is-hype-bet-legit" className={LINK}>
          Read more in our guide to whether Hype.bet is legit
        </Link>
        .
      </GuideP>

      <GuideH2>What could be better</GuideH2>
      <GuideList>
        <li>It&apos;s licensed in Curaçao rather than by an EU regulator.</li>
        <li>Table games, live casino and crash earn XP 20 times slower, so the bonus is built for slot players.</li>
        <li>Bonus money you haven&apos;t unlocked expires 30 days after you activate it.</li>
      </GuideList>

      <GuideH2>Questions about Hype.bet</GuideH2>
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

      <GuideH2>Our verdict</GuideH2>
      <GuideP>
        If you like slots and want to play them with other people, Hype.bet is the casino we&apos;d pick. It&apos;s the
        one we use every stream. The rooms are what make it different, the RTP is as high as it goes, and the rewards
        add up if you play regularly. Verify your account early and read the bonus terms before you deposit.
      </GuideP>
      <GuideP>
        Set a budget before you play and stop when you reach it. If gambling stops being fun,{' '}
        <Link href="/responsible-gambling" className={LINK}>
          there&apos;s free help available
        </Link>
        .
      </GuideP>
    </>
  )
}
