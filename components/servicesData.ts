/**
 * Everything on /services that has a price. The plan builder, the Get Started form and the
 * request Felipe receives all add up totals from here (lib/plan.ts). Ids are saved in links,
 * so keep them when a name changes. Keep it in step with the client
 * guide: change a price here only when the guide changes too.
 */

export type Tier = { id: string; name: string; amount: number; bestFor: string; time: string; intro?: string; includes: string[]; pages: number; has: string[] }

export const TIERS: Tier[] = [
  {
    id: 'starter',
    name: 'Starter',
    amount: 600,
    pages: 1,
    has: [],
    bestFor: 'Being online with the essentials',
    time: 'About 1 week',
    includes: [
      '1 page',
      'Custom design that works on phones',
      'Contact or booking request form',
      'Search basics, so Google can read your site',
      'Visitor stats',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    amount: 1200,
    pages: 5,
    has: ['edit', 'google'],
    bestFor: 'Getting found and explaining what you do',
    time: '2 to 3 weeks',
    intro: 'Everything in Starter, plus',
    includes: ['Up to 5 pages', 'Edit your own text and photos', 'Google Business Profile setup'],
  },
  {
    id: 'pro',
    name: 'Pro',
    amount: 2100,
    pages: 5,
    has: ['edit', 'google', 'calendar', 'emails', 'customers'],
    bestFor: 'Taking bookings and keeping track of customers',
    time: '3 to 5 weeks',
    intro: 'Everything in Business, plus',
    includes: ['Live booking calendar', 'Automatic confirmation and reminder emails', 'Simple customer list'],
  },
]

/** `from`: the price is a starting point. */
export type Row = { id: string; name: string; detail?: string; amount: number; from?: boolean }
/** `needs`: only useful when the website has one of these. Picking it without one offers the first, in the words of `needsText`. */
export type MonthlyRow = Row & { needs?: string[]; needsText?: string }
/** `type`: the Get Started project type it opens. */
export type ProjectRow = Row & { type: string; example?: { href: string; label: string } }

export const EXTRAS: Row[] = [
  { id: 'page', name: 'Extra page', amount: 75 },
  { id: 'edit', name: 'Edit your own text and photos', amount: 150 },
  { id: 'google', name: 'Google Business Profile setup', amount: 150 },
  { id: 'calendar', name: 'Live booking calendar', amount: 225 },
  { id: 'emails', name: 'Automatic confirmation and reminder emails', amount: 225 },
  { id: 'customers', name: 'Simple customer list', amount: 450, from: true },
  { id: 'chat', name: 'Website chat that answers common questions', amount: 600, from: true },
]

export const PROJECTS: ProjectRow[] = [
  { id: 'tuneup', name: 'Speed and SEO Tune-Up', detail: 'Up to 4 hours on a site you already have. I test it, fix what slows it down or makes it hard for Google to read, then test it again and show you both results', amount: 300, type: 'fix' },
  { id: 'band', name: 'Band Site and Press Kit', detail: 'One page with music, video, show dates, press kit, booking form and mailing list', amount: 500, type: 'website' },
  { id: 'store', name: 'Online Store', detail: '4 pages, secure checkout, shipping and tax settings, and 25 products added', amount: 2500, from: true, type: 'ecommerce' },
  { id: '3d', name: '3D or Animated Site', detail: '4 pages with a custom animated scene', amount: 3000, from: true, type: 'website', example: { href: 'https://home-realtor-design.vercel.app', label: 'See one: Home Realtor, a demo brand' } },
]

export const MONTHLY: MonthlyRow[] = [
  // The client guide also lists a downtime alert here. Add it once the alert is set up and tested.
  { id: 'hosting', name: 'Hosting with me', detail: 'Hosting for a standard site I built, important security updates and a saved copy of your site’s code', amount: 25 },
  { id: 'changes', name: 'Small changes', detail: '1 hour of edits each month', amount: 40 },
  { id: 'bugs', name: 'Bug tracking', detail: 'An alert to me when something on your site breaks, plus up to 30 minutes of checking and fixing each month', amount: 40 },
  { id: 'analytics', name: 'Analytics report', detail: 'A short summary of your visits and your calls or form clicks, with one recommendation', amount: 40 },
  { id: 'customers-care', name: 'Customer list upkeep', detail: 'Duplicates cleaned up, fields adjusted and a backup copy for you, up to 30 minutes each month', amount: 40, needs: ['customers'], needsText: 'Add it with a simple customer list' },
  { id: 'google-care', name: 'Google profile updates', detail: '1 post a month, plus new hours and photos you send me', amount: 40 },
  { id: 'seo', name: 'Monthly SEO', detail: 'About 2 hours of work on your website: one page improved for the local searches you choose, a check for problems Google reports, and a short report. Month 1 is setup and a plan', amount: 150 },
  { id: 'booking-care', name: 'Booking and email upkeep', detail: 'A monthly test of your calendar and emails, plus up to 30 minutes of changes', amount: 40, needs: ['calendar', 'emails'], needsText: 'Add it with a live booking calendar' },
  { id: 'store-care', name: 'Store upkeep', detail: 'A monthly test of your checkout, plus up to 3 products added or updated', amount: 40, needs: ['store'], needsText: 'Start an online store with upkeep' },
  { id: 'chat-care', name: 'Chat upkeep', detail: 'A monthly look at what the chat couldn’t answer, plus better answers', amount: 40, needs: ['chat'], needsText: 'Add it with website chat' },
]

export type Hosting = { id: string; choice: string; setup: string; monthly: string; amount: number; monthlyAmount: number }
export const HOSTING: Hosting[] = [
  { id: 'own', choice: 'You set up your own hosting', setup: 'Free', monthly: 'You pay the hosting company', amount: 0, monthlyAmount: 0 },
  { id: 'setup', choice: 'I set it up in an account you own', setup: '$75 once', monthly: 'You pay the hosting company', amount: 75, monthlyAmount: 0 },
  { id: 'me', choice: 'I host it for you', setup: 'Setup included', monthly: '$25 a month to me', amount: 0, monthlyAmount: 25 },
]
