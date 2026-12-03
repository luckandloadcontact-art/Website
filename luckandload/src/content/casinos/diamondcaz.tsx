import { GuideH2, GuideH3, GuideList, GuideP } from '@/components/guides/GuideContent'

// Everything here is sourced from diamondcaz.com itself (homepage, /faq, /about,
// /terms-of-bonus), confirmed directly by Kristian, or confirmed by email from Diamond's
// affiliate manager (2026-12-03) -- see memory/diamondcaz-partnership.md. Diamond is a
// brand-new partner: we haven't played here ourselves yet, so this is a first look at what
// they offer, not a verdict built on experience like our Hype.bet review.
export default function DiamondReview({ playUrl }: { playUrl: string }) {
  return (
    <>
      <GuideP>
        Diamond is a new partner for us. It&apos;s been running since 2024, operated by Aunexia Technology
        Limited out of Costa Rica. We haven&apos;t played here ourselves yet, so consider this a first look
        based on what Diamond and its affiliate team told us, not a verdict built on months of experience
        like our other reviews.
      </GuideP>

      <GuideH2>Overview</GuideH2>
      <GuideP>
        Diamond runs over 10,000 games in total, including more than 8,000 slots, a live casino section powered
        by Evolution, and 16 in-house games it calls &quot;Diamond Originals.&quot; You can deposit by card or
        crypto, from €10, and the site rates 4.3 out of 5 on Trustpilot from 31 reviews. Support is by live
        chat.
      </GuideP>

      <GuideH3>Game selection</GuideH3>
      <GuideP>
        Slots come from a wide range of studios, including Pragmatic Play, Hacksaw Gaming, Nolimit City,
        Betsoft, Big Time Gaming, Endorphina and BGaming, alongside crash-style games like Aviatrix. The
        &quot;Diamond Originals&quot; are the platform&apos;s own in-house games, similar in idea to other
        casinos&apos; proprietary titles, and they don&apos;t count towards wagering a bonus (see below).
      </GuideP>

      <GuideH3>RTP: top setting on Pragmatic Play, second-highest on Hacksaw and Nolimit City</GuideH3>
      <GuideP>
        Game studios publish several RTP versions of the same slot, and the casino picks which one it runs (see
        our{' '}
        <a href="/guides/does-rtp-matter" className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
          full explanation
        </a>{' '}
        of why that matters). On Diamond, it depends on the studio: Pragmatic Play games run on the top
        setting&nbsp;&mdash;&nbsp;Gates of Olympus 1000 pays out at 96.5%. Hacksaw Gaming and Nolimit City games
        run on their second-highest setting instead: Mental 2 at 94.04% (top setting 96.06%), and Xmas Drop at
        94.29% (top setting 96.22%).
      </GuideP>

      <GuideH2>Bonuses and promotions</GuideH2>
      <GuideP>
        The welcome offer is actually a package across your first three deposits, not a one-off: 100% on the
        first deposit (up to €1,000, plus 40 free spins), 50% on the second, and 25% on the third. It carries a
        35x wagering requirement on the deposit amount, a €5 max bet while a bonus is active, and a 14-day
        validity.
      </GuideP>
      <GuideP>On top of the welcome package, Diamond runs several recurring promotions:</GuideP>
      <GuideList>
        <li>
          <strong className="text-white">Tuesday bonus.</strong> 50% up to €100 on a top-up.
        </li>
        <li>
          <strong className="text-white">Friday bonus.</strong> 50% up to €300 on a top-up, 35x wagering, €20
          minimum deposit.
        </li>
        <li>
          <strong className="text-white">Weekly bonus.</strong> Based on your activity that week.
        </li>
        <li>
          <strong className="text-white">VIP programme.</strong> A dedicated host and tailored rewards for
          regular players.
        </li>
        <li>
          <strong className="text-white">Wager Races and seasonal events.</strong> Including an Advent calendar
          running all December.
        </li>
      </GuideList>
      <GuideP>
        Full welcome-bonus terms, including game contribution rates and free spins rules, are covered in the
        questions below and on{' '}
        <a href="https://diamondcaz.com/terms-of-bonus" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
          Diamond&apos;s own bonus policy
        </a>
        . Sign up through{' '}
        <a href={playUrl} target="_blank" rel="sponsored noopener noreferrer" className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
          our link
        </a>{' '}
        and our partner code is applied automatically.
      </GuideP>

      <GuideH2>Deposits and withdrawals</GuideH2>
      <GuideP>
        Deposits start from €10 by card or crypto. Diamond quotes 24 to 48 hours for withdrawals, usually
        faster in crypto. We haven&apos;t confirmed a maximum cashout or a gambling licence yet &mdash;
        we&apos;ll add that once we have.
      </GuideP>

      <GuideH2>Our take so far</GuideH2>
      <GuideP>
        On paper, Diamond looks solid: card and crypto deposits, a large game library across well-known
        studios, a respectable Trustpilot score, Pragmatic Play games running at their best RTP, and a deeper
        promotions calendar than just a welcome bonus. The Hacksaw Gaming and Nolimit City RTP settings are the
        one thing worth knowing about going in. We&apos;ll update this review properly once we&apos;ve actually
        played here ourselves.
      </GuideP>
    </>
  )
}
