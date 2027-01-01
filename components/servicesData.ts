/**
 * Everything on /services that has a price. Keep it in step with the client
 * guide: change a price here only when the guide changes too.
 */

export type Tier = { name: string; price: string; bestFor: string; time: string; intro?: string; includes: string[]; href: string }

export const TIERS: Tier[] = [
  {
    name: 'Starter',
    price: '$600',
    bestFor: 'Being online with the essentials',
    time: 'About 1 week',
    includes: [
      '1 page',
      'Custom design that works on phones',
      'Contact or booking request form',
      'Search basics, so Google can read your site',
      'Visitor stats',
    ],
    href: '/get-started?type=website',
  },
  {
    name: 'Business',
    price: '$1,200',
    bestFor: 'Getting found and explaining what you do',
    time: '2 to 3 weeks',
    intro: 'Everything in Starter, plus',
    includes: ['Up to 5 pages', 'Edit your own text and photos', 'Google Business Profile setup'],
    href: '/get-started?type=website',
  },
  {
    name: 'Pro',
    price: '$2,100',
    bestFor: 'Taking bookings and keeping track of customers',
    time: '3 to 5 weeks',
    intro: 'Everything in Business, plus',
    includes: ['Live booking calendar', 'Automatic confirmation and reminder emails', 'Simple customer list'],
    href: '/get-started?type=website',
  },
]

export type Row = { name: string; detail?: string; price: string }

export const EXTRAS: Row[] = [
  { name: 'Extra page', price: '$75' },
  { name: 'Edit your own text and photos', price: '$150' },
  { name: 'Google Business Profile setup', price: '$150' },
  { name: 'Live booking calendar', price: '$225' },
  { name: 'Automatic confirmation and reminder emails', price: '$225' },
  { name: 'Simple customer list', price: 'From $450' },
  { name: 'Website chat that answers common questions', price: 'From $600' },
]

export const PROJECTS: Row[] = [
  { name: 'Speed and SEO Tune-Up', detail: 'Up to 4 hours on a site you already have. I test it, fix what slows it down or makes it hard for Google to read, then test it again and show you both results', price: '$300' },
  { name: 'Band Site and Press Kit', detail: 'One page with music, video, show dates, press kit, booking form and mailing list', price: '$500' },
  { name: 'Online Store', detail: '4 pages, secure checkout, shipping and tax settings, and 25 products added', price: 'From $2,500' },
  { name: '3D or Animated Site', detail: '4 pages with a custom animated scene', price: 'From $3,000' },
]

export const MONTHLY: Row[] = [
  // The client guide also lists a downtime alert here. Add it once the alert is set up and tested.
  { name: 'Hosting with me', detail: 'Hosting for a standard site I built, important security updates and a saved copy of your site’s code', price: '$25' },
  { name: 'Small changes', detail: '1 hour of edits each month', price: '$40' },
  { name: 'Bug tracking', detail: 'An alert to me when something on your site breaks, plus up to 30 minutes of checking and fixing each month', price: '$40' },
  { name: 'Analytics report', detail: 'A short summary of your visits and your calls or form clicks, with one recommendation', price: '$40' },
  { name: 'Customer list upkeep', detail: 'Duplicates cleaned up, fields adjusted and a backup copy for you, up to 30 minutes each month', price: '$40' },
  { name: 'Google profile updates', detail: '1 post a month, plus new hours and photos you send me', price: '$40' },
  { name: 'Monthly SEO', detail: 'About 2 hours of work on your website: one page improved for the local searches you choose, a check for problems Google reports, and a short report. Month 1 is setup and a plan', price: '$150' },
  { name: 'Booking and email upkeep', detail: 'A monthly test of your calendar and emails, plus up to 30 minutes of changes', price: '$40' },
  { name: 'Store upkeep', detail: 'A monthly test of your checkout, plus up to 3 products added or updated', price: '$40' },
  { name: 'Chat upkeep', detail: 'A monthly look at what the chat couldn’t answer, plus better answers', price: '$40' },
]

export const HOSTING: { choice: string; setup: string; monthly: string }[] = [
  { choice: 'You set up your own hosting', setup: 'Free', monthly: 'You pay the hosting company' },
  { choice: 'I set it up in an account you own', setup: '$75', monthly: 'You pay the hosting company' },
  { choice: 'I host it for you', setup: 'Included', monthly: '$25 to me' },
]
