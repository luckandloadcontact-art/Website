export const SITE_URL = 'https://luckandloadtv.com'

export type Author = {
  slug: string
  name: string
  alias?: string
  image: string
  role: string
  bio: string
  about: string[]
  funFact?: string
}

export type Guide = {
  slug: string
  title: string
  // Optional override for the <title> tag / search result title. Falls back to `title`.
  metaTitle?: string
  description: string
  authorSlug: string
  published: string
  updated: string
  readingMinutes: number
  // Optional opening sentence for the Hype.bet box at the end of the article.
  ctaLead?: string
  // Shown on the guides overview. `position` is a CSS object-position for cropping the image.
  category: string
  cover: { src: string; position?: string }
  // Always shown as the big card at the top of the guides overview, whatever its date.
  pinned?: boolean
  // Optional 16:9 image in public/ used as the share image instead of the generated title card.
  shareImage?: string
}

export const AUTHORS: Author[] = [
  {
    slug: 'kristian',
    name: 'Kristian',
    alias: 'Luck',
    image: '/authors/kristian.jpg',
    role: 'Co-founder of LuckAndLoadTV',
    bio: 'Kristian, better known as "Luck", is the co-founder of LuckAndLoadTV, a Norwegian casino streaming and entertainment brand he runs alongside Simon.',
    about: [
      'Kristian, better known as "Luck", is the co-founder of LuckAndLoadTV, a Norwegian casino streaming and entertainment brand he runs alongside Simon.',
      'What started as a shared passion for online slots, bonus hunts, and multiplayer casino rooms eventually turned into a full-time job. In September 2026, Kristian and Simon decided to go all in, leaving their regular jobs behind to focus on streaming and building the LuckAndLoadTV community.',
      'Kristian holds a bachelor\'s degree in Digital Marketing and Sales Management and has several years of experience in content creation, website development, and online marketing.',
      'When he\'s not chasing max wins on stream, Kristian writes about slot games, new releases, bonus features, and everything happening in the online casino world. Expect firsthand experiences, honest opinions, and probably a little too much enthusiasm for a good bonus hunt.',
    ],
    funFact: 'I have been bit by a lion.',
  },
  {
    slug: 'simon',
    name: 'Simon',
    image: '/authors/simon.jpg',
    role: 'Co-founder of LuckAndLoadTV',
    bio: 'Simon is the co-founder of LuckAndLoadTV, a Norwegian casino streaming and entertainment brand run together with Kristian.',
    about: [
      'Simon is the co-founder of LuckAndLoadTV, a Norwegian casino streaming and entertainment brand run together with Kristian.',
      'The two friends first went live in September 2025, after deciding to stop talking about streaming and actually do it. In September 2026, Simon and Kristian left their regular jobs to work on LuckAndLoadTV full-time.',
      'Simon has an education in marketing and writes articles for LuckAndLoadTV about online casinos, bonuses and how the games work.',
      'When he\'s not writing, you can find Simon live on Kick and Twitch, hosting bonus hunts and multiplayer casino rooms, or in the LuckAndLoadTV Discord, where the banter carries on after the stream ends.',
    ],
  },
]

// Newest first. Each guide's body is registered in app/guides/[slug]/page.tsx.
export const GUIDES: Guide[] = [
  {
    slug: 'how-long-do-saved-slot-bonuses-last',
    category: 'Bonus hunts',
    cover: { src: '/guides/le-bandit-round-interrupted.png', position: 'center' },
    title: 'How Long Do Saved Slot Bonuses Last?',
    metaTitle: 'How Long Do Saved Slot Bonuses Last? (25+ Providers)',
    description:
      'How long do saved slot bonuses last? Compare bonus save times for 25+ providers, including Hacksaw Gaming, Pragmatic Play and Nolimit City.',
    authorSlug: 'kristian',
    published: '2026-12-21',
    updated: '2026-12-21',
    readingMinutes: 7,
    ctaLead: 'Every provider in this guide is on Hype.bet, where the game rules are easy to find.',
  },
  {
    slug: 'what-is-an-ante-bet',
    category: 'Slot features',
    cover: { src: '/guides/gates-olympus-2500-ante-bet.png', position: 'center' },
    title: 'What Is an Ante Bet in Slots? Double Chance Explained',
    description:
      'What an ante bet (Double Chance) does, real examples from 1.5x to 50x, why it waters down base-game wins, and why we sometimes turn it off entirely.',
    authorSlug: 'kristian',
    published: '2026-12-10',
    updated: '2026-12-10',
    readingMinutes: 6,
    ctaLead: 'Every slot in this guide is on Hype.bet, where the RTP is always listed under the game name.',
  },
  {
    slug: 'hype-bet-review',
    pinned: true,
    category: 'Hype.bet',
    cover: { src: '/guides/hype-bet-review-cover.png', position: 'center' },
    title: 'Hype.bet Review 2026: Our Honest Verdict After a Year',
    description:
      'Our Hype.bet review after a year of streaming there: multiplayer rooms, RTP, the welcome bonus, Hype Time, withdrawals, the downsides and our verdict.',
    authorSlug: 'kristian',
    published: '2026-11-13',
    updated: '2026-11-24',
    readingMinutes: 6,
    ctaLead: 'Hype.bet is where we stream every week, and where our multiplayer room is.',
  },
  {
    slug: 'can-you-gamble-on-twitch',
    category: 'Streaming',
    cover: { src: '/guides/can-you-gamble-on-twitch-thumb3.jpg', position: 'center' },
    shareImage: '/guides/can-you-gamble-on-twitch-thumb3.jpg',
    title: 'Can You Gamble on Twitch? How Gambling Streamers Work',
    description:
      'Can you gamble on Twitch? The Twitch, Kick and YouTube gambling rules from streamers who use them, which sites streamers use and how they make money.',
    authorSlug: 'simon',
    published: '2026-11-17',
    updated: '2026-11-17',
    readingMinutes: 8,
    ctaLead: 'We stream slots on Kick and Twitch, in a Hype.bet multiplayer room you can join.',
  },
  {
    slug: 'multiplayer-casino',
    category: 'Multiplayer',
    cover: { src: '/guides/multiplayer-casino-thumb.jpg', position: 'center' },
    shareImage: '/guides/multiplayer-casino-thumb.jpg',
    title: 'Multiplayer Casino: How to Play Slots With Friends Online',
    description:
      'How multiplayer casino rooms work: play slots with friends or streamers from one shared pool, how wins are split, and what 7,000+ joins taught us.',
    authorSlug: 'kristian',
    published: '2026-11-14',
    updated: '2026-11-24',
    readingMinutes: 6,
    ctaLead: 'Our multiplayer room is open on almost every stream, on Hype.bet.',
  },
  {
    slug: 'what-is-a-bonus-hunt',
    category: 'Bonus hunts',
    cover: { src: '/guides/bonus-hunt-cover.jpg', position: 'center' },
    title: 'What Is a Bonus Hunt? How It Works, Explained by Streamers',
    description:
      'What is a bonus hunt? How streamers collect and open slot bonuses, what break-even means, an example with numbers, and the hunt formats we run on stream.',
    authorSlug: 'kristian',
    published: '2026-11-12',
    updated: '2026-11-17',
    readingMinutes: 6,
    ctaLead: 'Our bonus hunts run live on Kick and Twitch, in a Hype.bet multiplayer room you can join.',
  },
  {
    slug: 'does-rtp-matter',
    category: 'RTP',
    cover: { src: '/guides/slot-rtp-cover.jpg', position: 'center' },
    title: 'Does Slot RTP Matter? Hacksaw and Nolimit City RTP Versions',
    description:
      'Slot RTP explained: why the same slot pays back less at some casinos, the RTP versions at Hacksaw, Nolimit City and Pragmatic, and how to check it.',
    authorSlug: 'simon',
    published: '2026-11-10',
    updated: '2026-11-17',
    readingMinutes: 7,
    ctaLead: 'Hype.bet shows the RTP on every slot and runs the top versions of the games we play most.',
  },
  {
    slug: 'wagering-requirements',
    category: 'Bonuses',
    cover: { src: '/guides/wagering-cover.jpg', position: 'center' },
    title: 'Wagering Requirements: Is a Casino Welcome Bonus Worth It?',
    description:
      "What wagering requirements really cost, the 14,000 kr win I couldn't withdraw, no wagering bonuses, and when to skip the casino welcome bonus.",
    authorSlug: 'kristian',
    published: '2026-11-05',
    updated: '2026-11-17',
    readingMinutes: 4,
  },
  {
    slug: 'is-hype-bet-legit',
    category: 'Hype.bet',
    cover: { src: '/guides/is-hype-bet-legit-cover.jpg', position: 'center' },
    title: 'Is Hype.bet Legit? Our Honest Answer After a Year',
    description:
      'Is Hype.bet legit and safe? Who runs it, its license, what Trustpilot reviews say, whether the games are rigged, and how to avoid problems with withdrawals.',
    authorSlug: 'simon',
    published: '2026-11-04', // Shown as our first guide, at the bottom of the list
    updated: '2026-11-24',
    readingMinutes: 5,
    ctaLead: "We've played on Hype.bet for more than a year without any significant problems.",
  },
]

// A guide goes live at midnight Norwegian time on its `published` date. Until then it's left out
// of every list and its page returns 404, so a guide can be added ahead of time. Pages that list
// guides revalidate hourly, so it appears without a new deploy.
export const GUIDES_REVALIDATE_SECONDS = 3600

function todayInOslo(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Europe/Oslo' }) // YYYY-MM-DD
}

export function isPublished(guide: Guide, now = new Date()) {
  return guide.published <= todayInOslo(now)
}

export function publishedGuides(now = new Date()) {
  return GUIDES.filter(guide => isPublished(guide, now))
}

export function getGuide(slug: string) {
  return GUIDES.find(guide => guide.slug === slug)
}

export function getAuthor(slug: string) {
  return AUTHORS.find(author => author.slug === slug)
}

export function formatGuideDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** Page title with " – LuckAndLoadTV" added only when it still fits in Google's ~60 characters. */
export function seoTitle(title: string) {
  const branded = `${title} – LuckAndLoadTV`
  return branded.length <= 60 ? branded : title
}

/**
 * Where "Read our Hype.bet review" links go: the review guide once it's published, and the bonus
 * code page until then. The anchor text says "review", so it should point at the review page.
 */
export function hypeReviewHref(now = new Date()) {
  const review = getGuide('hype-bet-review')
  return review && isPublished(review, now) ? '/guides/hype-bet-review' : '/casinos/hype-bet'
}

/** A guide's path once it's published, otherwise null, so other pages can link to it ahead of time. */
export function publishedGuideHref(slug: string, now = new Date()) {
  const guide = getGuide(slug)
  return guide && isPublished(guide, now) ? `/guides/${slug}` : null
}
