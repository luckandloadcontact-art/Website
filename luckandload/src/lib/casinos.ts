// Casinos listed on /casinos. Add a new entry here to get a card on the list and its own review
// page at /casinos/<slug>. Only state facts we have checked: the casino's own site, its help
// centre, or the casino in writing. Longer casino-specific sections (bonus mechanics and the like)
// go in src/content/casinos/<slug>.tsx and are registered in app/casinos/[slug]/page.tsx.

export type CasinoDetail = { label: string; value: string }

export type CasinoFaq = { question: string; answer: string }

export type CasinoOffer = {
  headline: string
  extra?: { text: string; condition: string } // Shown under the headline, kept out of the page title
  ends: string | null // YYYY-MM-DD, the last day of the offer. Hidden automatically after that day.
  banner: { src: string; width: number; height: number; alt: string } | null
}

export type Casino = {
  slug: string
  name: string
  logo: string
  playUrl: string
  code: string | null
  tags: string[]
  highlights: string[]
  welcomeOffer: CasinoOffer | null
  ourPerks: CasinoPerk[]
  details: CasinoDetail[] // Shown on the review page. The list card skips Operator and Multiplayer rooms.
  pros: string[]
  cons: string[]
  faq: CasinoFaq[]
  shareImage: string // 1200x630 preview when the review page is shared (Discord, X, Kick)
  description: string // Meta description for the review page
  reviewTitle: string
  authorSlug: string
  updated: string
  guideSlugs?: string[] // Guides linked under "More about" on the review page
  // false while a partnership is still being set up: the page still builds (for direct-link
  // review), but is noindex and left out of the public list, the "All casinos" link and the
  // sitemap. Flip to true (or remove) once it's ready to go live.
  published?: boolean
  // Big banner at the top of the review page, pulled from the casino's own branding. Optional so
  // existing pages are unaffected until they get one too.
  heroImage?: { src: string; width: number; height: number; alt: string }
  // An independent, checkable rating to show instead of inventing our own "trust score".
  trustScore?: { source: string; rating: number; outOf: number; reviewCount: number; checked: string }
  bonusType?: { label: string; text: string }
}

export type CasinoPerk = { title: string; text: string }

export const CASINOS: Casino[] = [
  {
    slug: 'hype-bet',
    name: 'Hype.bet',
    logo: '/casinos/hype-bet.png',
    playUrl: 'https://hype.bet/LuckAndLoad',
    code: 'LuckAndLoad',
    tags: ['Multiplayer rooms', 'Highest RTP', 'Monthly cash draw'],
    highlights: [
      'Play in shared multiplayer rooms with us and other viewers, live on stream',
      'Slots run on the highest RTP settings available',
      'Players under our code compete for $1,000 in prizes every month',
    ],
    welcomeOffer: {
      headline: '100% up to $500 + 100 free spins',
      extra: { text: '+ 10 Hype Holiday Cash Draw tickets', condition: 'Make a deposit and claim all the Hype Holiday bonuses.' },
      ends: '2026-12-31', // Hype's own Hype Holiday banner says "Event ends: Dec 31, 23:59 ET"
      banner: {
        src: '/casinos/hype-holiday-welcome-banner.png',
        width: 820,
        height: 1392,
        alt: 'Hype Holiday: $50K in cash drops plus a $25K leaderboard, with a 100% welcome bonus, 100 free spins and 10 cash draw tickets for new players',
      },
    },
    ourPerks: [
      {
        title: 'Monthly leaderboard',
        text: '$1,000 in prizes every month: ranked prizes for the top 6 and a $20 random draw among everyone who plays under our code.',
      },
      {
        title: 'Multiplayer rooms',
        text: 'Join our room during streams and play a session with us. Leave whenever you want.',
      },
      {
        title: 'Giveaways',
        text: 'Regular giveaways on stream and in our Discord.',
      },
      {
        title: 'Room wheel',
        text: 'At least once a month we spin a wheel with a $2,500 top prize in our room. The win is split between the players by how much each of them wagered in the room, and we take no cut. It has paid out more than $10,000 so far.',
      },
    ],
    details: [
      { label: 'Operator', value: 'BlackSands B.V.' },
      { label: 'License', value: 'Curaçao Gaming Authority, OGL/2024/985/0430' },
      { label: 'RTP', value: 'Highest available settings' },
      { label: 'Payments', value: 'Crypto and Interac' },
      { label: 'Multiplayer rooms', value: 'Yes, for casino games' },
      { label: 'Our code', value: 'LuckAndLoad' },
    ],
    pros: [
      'Multiplayer rooms. You can play in a shared room with friends or a streamer in real time, and Hype.bet calls itself the world’s only multiplayer online casino.',
      'Slots run on the highest RTP settings available, so you get the best possible odds on the games.',
      'A welcome bonus that unlocks as you play. Every part you unlock can be withdrawn straight away, with no wagering on it.',
      'Hype Time every month: every 1,000 XP is a ticket, and a guaranteed $25,000 for the top 10. The main prize changes monthly — in December it’s the Hype Holiday Cash Drop.',
      'A loyalty program where points can be swapped for bonuses, weekly rakeback and free withdrawals.',
      'We’ve played at Hype.bet for more than a year, and neither we nor our players have run into any significant problems.',
    ],
    cons: [
      'It’s licensed in Curaçao rather than by an EU regulator.',
      'Table games, live casino and crash earn XP 20 times slower than slots, so the welcome bonus unlocks much faster on slots.',
      'Bonus money you haven’t unlocked expires 30 days after you activate it.',
    ],
    faq: [
      {
        question: 'Is there a Hype.bet bonus code or promo code?',
        answer:
          'There’s no promo code to type in at Hype.bet. Our referral code, LuckAndLoad, is added when you sign up through our link, hype.bet/LuckAndLoad. That puts you on our monthly leaderboard and, as a new player, in our monthly $100 draw. New players can also claim Hype.bet’s first-deposit welcome offer, shown at the top of this page.',
      },
      {
        question: 'How does the Hype.bet RakeBoost bonus work?',
        answer:
          'Your first deposit is matched 100%, up to $500, but the bonus isn’t paid out all at once. It unlocks in four equal parts as you earn XP. Every $1 you bet on slots or sports earns 1 XP, and the total XP you need is 50 times your bonus. Each part can be withdrawn as soon as it unlocks.',
      },
      {
        question: 'Does Hype.bet have a no deposit bonus?',
        answer:
          'No, Hype.bet doesn’t have a no deposit bonus. The welcome offer is a 100% first-deposit match up to $500 plus 100 free spins, so it requires a deposit to claim. It’s shown at the top of this page.',
      },
      {
        question: 'How does Hype Time work?',
        answer:
          'Hype Time runs every month and ends on the last day of the month at 23:59 EST. Every 1,000 XP you earn gives you a ticket, and the top 10 players at the end of the month share a guaranteed $25,000. The main prize changes month to month — in December it’s the Hype Holiday Cash Drop, $50,000 given away across five live drops on Dec 7, 14, 21, 28 and Jan 2. Slots played in a multiplayer room earn double XP during the campaign, so you collect tickets twice as fast.',
      },
      {
        question: 'How do Hype.bet multiplayer rooms work?',
        answer:
          'A host opens a room and picks the games and bet size. Players can watch for free or add money to a shared pool. Every win or loss is split by each player’s share of the pool, and you can leave at any time. Rooms are for casino games only, not sports betting.',
      },
      {
        question: 'Is Hype.bet legit?',
        answer:
          'We’ve streamed and played on Hype.bet for more than a year, and neither we nor the players under our code have run into any significant problems. It’s run by BlackSands B.V. and licensed in Curaçao. Like most casinos, it can ask for ID before a withdrawal, so verifying your account early makes cashing out smoother.',
      },
      {
        question: 'How fast are Hype.bet withdrawals?',
        answer:
          'In our experience, crypto withdrawals usually arrive in under 20 minutes. We use Bitcoin and Ethereum, and many of our players say the same. The minimum withdrawal is $50, and Hype.bet can ask for ID first, so verify your account early.',
      },
      {
        question: 'Is Hype.bet licensed?',
        answer:
          'Yes. Hype.bet is run by BlackSands B.V. in Curaçao and licensed by the Curaçao Gaming Authority under license number OGL/2024/985/0430. Check that it’s legal and available where you live before you sign up.',
      },
    ],
    shareImage: '/og/hype-bet.jpg',
    description:
      'The Hype.bet bonus code LuckAndLoad explained: 100% RakeBoost up to $500, 100 free spins, the monthly Hype Time prize draw, double XP in rooms and the bonus terms.',
    reviewTitle: 'Hype.bet Bonus Code and Welcome Offer 2026',
    authorSlug: 'kristian',
    guideSlugs: ['hype-bet-review', 'is-hype-bet-legit', 'does-rtp-matter', 'what-is-a-bonus-hunt'],
    updated: '2026-12-03',
  },
  {
    // New partner (confirmed 2026-12-03). NOT public yet: `published: false` keeps it out of the
    // casino list, the "All casinos" link and the sitemap, but the page still builds so it can be
    // reviewed directly at /casinos/diamondcaz. Flip `published` to true (or delete the line) once
    // we're ready to go live.
    // Operator (Aunexia Technology Limited, Costa Rica) and established year (2024) confirmed
    // directly by Diamond's affiliate manager by email, 2026-12-03. Still don't have: a gambling
    // licence/jurisdiction (Costa Rica doesn't licence online gambling specifically, and none was
    // given), or a max cashout figure.
    slug: 'diamondcaz',
    name: 'Diamond',
    logo: '/casinos/diamondcaz-icon.png',
    heroImage: {
      src: '/casinos/diamondcaz-hero.png',
      width: 1770,
      height: 1150,
      alt: 'The Diamond lobby: the welcome bonus and Friday bonus banners, game categories, recent big wins and new games',
    },
    trustScore: { source: 'Trustpilot', rating: 4.3, outOf: 5, reviewCount: 31, checked: '2026-12-03' },
    bonusType: {
      label: 'Deposit Match Bonus',
      text: 'Must be wagered 35x before it moves to your withdrawable balance -- not cashable right away.',
    },
    playUrl: 'https://diamondcaz.com/?modal=register&ref=LUCKANDLOAD100',
    code: 'LUCKANDLOAD100',
    tags: ['New partner'],
    highlights: [
      'Up to €1,000 welcome bonus + 40 free spins on your first deposit',
      'Deposit by card or crypto',
      'Rated 4.3 out of 5 on Trustpilot (31 reviews)',
    ],
    welcomeOffer: {
      headline: '100% up to €1,000 + 40 free spins',
      extra: {
        text: '+ matched bonuses on your 2nd and 3rd deposits',
        condition: 'Welcome package: 100% on deposit 1, 50% on deposit 2, 25% on deposit 3, plus free spins.',
      },
      ends: null,
      banner: {
        src: '/casinos/diamondcaz-welcome-banner.png',
        width: 555,
        height: 274,
        alt: 'Diamond welcome bonus: up to €1,000 + 40 free spins on Gift Rush, 100% on your first deposit',
      },
    },
    ourPerks: [],
    details: [
      { label: '🔑 Our code', value: 'LUCKANDLOAD100' },
      { label: '💰 Min deposit', value: '€10' },
      { label: '💳 Payments', value: 'Card and crypto' },
      { label: '📊 RTP range', value: '94–96.5%' },
      { label: '🎲 Wagering requirement', value: '35x the deposit amount' },
      { label: '🎯 Max bet during a bonus', value: '€5 per spin' },
      { label: '⏳ Bonus validity', value: '14 days from activation' },
      { label: '⚡ Payout time', value: '24–48 hours (crypto often faster)' },
      { label: '🎮 Games', value: '10,000+' },
      { label: '📅 Established', value: '2024' },
      { label: '💬 Support', value: 'Live chat' },
      { label: '🏢 Operator', value: 'Aunexia Technology Limited (Costa Rica)' },
    ],
    pros: [
      'Deposits by card or crypto, so you’re not limited to one payment method.',
      'High RTP, though not every studio is on the very top setting: Pragmatic Play slots run on the top RTP here — Gates of Olympus 1000, for example, pays out at 96.5% — while Hacksaw Gaming and Nolimit City slots run on their second-highest setting instead, such as Mental 2 at 94.04% and Xmas Drop at 94.29%.',
      'Responsible gambling tools from GamCare and BetBlocker are built into the site.',
      'A wide range of game providers, including Evolution, Betsoft, Big Time Gaming, Endorphina, BGaming and Evoplay.',
      'Several reload bonuses beyond the welcome package: 50% up to €100 on Tuesdays, 50% up to €300 on Fridays, plus a weekly bonus based on your activity.',
      'A VIP programme with a dedicated host, plus regular Wager Races and seasonal events — including an Advent calendar running all December.',
    ],
    cons: [
      'We’re new to Diamond ourselves and haven’t played here yet, so this is a first look based on their terms, not a full verdict from experience.',
      'The wagering requirement is 35x the deposit amount, so a €100 bonus needs €3,500 in total bets to clear.',
      'No withdrawals are possible while a bonus is active, deposits included, unless you cancel the bonus first.',
    ],
    faq: [
      {
        question: 'Is there a Diamond bonus code?',
        answer:
          'Yes. Our partner code is LUCKANDLOAD100, and it’s applied automatically when you sign up through our link.',
      },
      {
        question: 'How much do I have to wager the welcome bonus?',
        answer:
          'The welcome bonus has a wagering requirement of 35x the deposit amount. For a €100 deposit, that’s €3,500 in total bets before the bonus winnings move to your withdrawable balance.',
      },
      {
        question: 'What’s the maximum bet while a bonus is active?',
        answer:
          '€5 per spin, bonus buys included. Betting more can get the bonus and its winnings cancelled.',
      },
      {
        question: 'Which games count towards the wagering requirement?',
        answer:
          'Slots and live game shows count 100%. Table games, live tables, crash games and instant games count 10% (a €10 bet only moves the wager forward by €1). Diamond’s own in-house games, “Diamond Originals”, don’t count at all, but you can still play them during a bonus without affecting its progress.',
      },
      {
        question: 'How long do I have to clear the bonus?',
        answer:
          'A bonus is valid for 14 days from activation. After that, the bonus and any winnings still sitting in the bonus balance are removed from the account.',
      },
      {
        question: 'Can I withdraw while a bonus is active?',
        answer:
          'No, not even your deposit. You can cancel the bonus at any time from your account instead: the bonus and its winnings are removed, and your real balance becomes withdrawable again.',
      },
      {
        question: 'What about free spins winnings?',
        answer:
          'Free spin winnings are credited as a bonus with the same 35x wagering requirement and 14-day validity, and what you can withdraw from them is capped at €100. No-deposit free spins need a deposit of at least €10 before you can withdraw anything won from them.',
      },
      {
        question: 'Does Diamond run the highest RTP settings?',
        answer:
          'It depends on the studio. Pragmatic Play games run on the top setting — Gates of Olympus 1000 pays out at 96.5%. Hacksaw Gaming and Nolimit City games run on their second-highest setting instead: Mental 2 at 94.04% (top setting 96.06%) and Xmas Drop at 94.29% (top setting 96.22%). Checked by our own team, December 2026.',
      },
      {
        question: 'Who operates Diamond?',
        answer:
          'Diamond (diamondcaz.com) has been running since 2024 and is operated by Aunexia Technology Limited, based in Costa Rica.',
      },
      {
        question: 'Are there bonuses besides the welcome offer?',
        answer:
          'Yes. The welcome package itself runs across your first three deposits: 100% on the first, 50% on the second and 25% on the third, plus free spins. On top of that there’s a 50% up to €100 bonus every Tuesday, 50% up to €300 every Friday, a weekly bonus based on your activity, a VIP programme with a dedicated host, and regular Wager Races and seasonal events, including an Advent calendar running all December.',
      },
    ],
    shareImage: '/casinos/diamondcaz-og.jpg',
    description:
      'Diamond bonus code LUCKANDLOAD100: 100% welcome bonus up to €1,000 + 40 free spins, wagering requirement and bonus terms explained.',
    reviewTitle: 'Diamond Casino Bonus Code and Welcome Offer',
    authorSlug: 'kristian',
    updated: '2026-12-03',
    published: false,
  },
  {
    // New partner (confirmed 2026-12-11). NOT public yet: `published: false`, same as diamondcaz
    // above. Tracking link confirmed by email from Rainbet's affiliate manager (Isaac C,
    // 2026-12-11): "Your unique tracking link: https://playrainbet.com/tipbbbsf0". Their Affilka
    // panel also offers that same link as a <script> embed (for use as a JS banner widget), but
    // the plain link works fine as a normal href, so that's what's used here.
    // Still missing, do NOT guess any of this -- ask Kristian / Rainbet's affiliate manager
    // directly before filling it in:
    // - The actual welcome bonus terms. The landing is named "Rainbet 250% Bonus" in their panel,
    //   but Kristian couldn't find the real terms and has messaged Rainbet about it (2026-12-10).
    // - Whether there's a typed-in bonus code at all, or if it's link-only like this tracking URL.
    // - Operator and licence: public sources disagree heavily (Curaçao vs. Anjouan, and which
    //   company -- RBGAMING N.V. is named most, but not consistently). Get this in writing from
    //   Rainbet directly rather than trusting review-site aggregation, same as we did for Diamond.
    // - Trustpilot/casino.guru rating: sources found online range from 2.1 to 3.6 out of 5, and one
    //   casino.guru summary flagged "unfair" T&Cs and a handful of complaints -- check the live
    //   number directly before ever putting a trustScore on this page.
    // - A hero image (a screenshot of their own lobby/homepage, like diamondcaz-hero.png).
    slug: 'rainbet',
    name: 'Rainbet',
    logo: '/casinos/rainbet-icon.png',
    playUrl: 'https://playrainbet.com/tipbbbsf0',
    code: null,
    tags: ['New partner'],
    highlights: [],
    welcomeOffer: null,
    ourPerks: [],
    details: [],
    pros: [],
    cons: [
      'We’re new to Rainbet ourselves and haven’t played here yet, so this is a first look, not a full verdict from experience.',
      'We haven’t confirmed the exact welcome bonus terms yet — we’ll add them once Rainbet gets back to us.',
    ],
    faq: [],
    shareImage: '/casinos/rainbet-og.jpg',
    description: 'Rainbet bonus code and welcome offer — details coming once we’ve confirmed the terms directly with Rainbet.',
    reviewTitle: 'Rainbet Bonus Code and Welcome Offer',
    authorSlug: 'kristian',
    updated: '2026-12-11',
    published: false,
  },
]

/** Casinos safe to show publicly -- excludes drafts still being set up (see `published` above). */
export const PUBLISHED_CASINOS = CASINOS.filter(casino => casino.published !== false)

export function getCasino(slug: string) {
  return CASINOS.find(casino => casino.slug === slug)
}

/** The welcome offer, or null once its last day has passed (UTC). */
export function activeOffer(casino: Casino, now = new Date()): CasinoOffer | null {
  const offer = casino.welcomeOffer
  if (!offer) return null
  if (offer.ends && now.toISOString().slice(0, 10) > offer.ends) return null
  return offer
}

export function formatOfferEnd(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
