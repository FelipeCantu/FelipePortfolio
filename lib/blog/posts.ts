/**
 * Blog posts written for clients (bands, restaurants, local businesses) that live in
 * this repo instead of Sanity. They are merged with the Sanity posts in lib/blog/index.ts,
 * so /blog, /post/[slug] and the sitemap show both the same way.
 *
 * To add a post: copy one entry, give it a new slug, write the body in simple Markdown
 * (see lib/blog/markdown.ts for what's supported) and add a 1600x1000 cover image to
 * public/images/blog/.
 */

export interface LocalPostSource {
  slug: string
  title: string
  excerpt: string
  publishedAt: string
  cover: { src: string; alt: string }
  body: string
}

export const LOCAL_POSTS: LocalPostSource[] = [
  {
    slug: 'band-website-checklist',
    title: 'What a Band Website Needs (and Why a Link-in-Bio Page Isn’t Enough)',
    excerpt:
      'A practical checklist for Oklahoma City bands and musicians: what to put on your website so fans, venues and press can find your music, shows and booking info in seconds.',
    publishedAt: '2026-12-21T18:00:00.000Z',
    cover: { src: '/images/blog/band-website-checklist.png', alt: 'Cover: What a band website needs' },
    body: `
If you play music in Oklahoma City, your Instagram probably does a lot of the work. It shows you’re active, it’s where fans talk to you, and it’s free. But when a talent buyer, a music writer or someone who just saw your set wants to know more, they usually do one thing first: they search your band’s name.

What they find in that moment matters. A website you own gives them one clear place with everything they need, on your terms, without an algorithm deciding what they see.

Here’s what I’d put on it.

## 1. Your music, playable right away

Put your best song where people see it first, not three clicks deep. Spotify, Bandcamp, Apple Music, SoundCloud and YouTube all let you embed a player on your own page, so a visitor can press play without leaving.

- Lead with one song: the one you’d play for a stranger.
- Link to every platform you’re on, so fans can listen where they already do.
- If you sell music on Bandcamp, make that link easy to find. It’s one of the most direct ways for fans to pay you.

![A band home page on a phone, with a play button for the newest single, the next show with a Tickets button, and Book us and Join the list buttons](/images/blog/band-home-phone.png "On a phone, your best song, your next show and your booking link should all be one tap away.")

## 2. Show dates that are actually up to date

A show list that still has last spring’s dates makes people wonder if the band is still playing. For each show, list the date, venue, city, start time and a ticket link.

If keeping it updated sounds like a chore, the list can pull from a service you already use, like Bandsintown, so you only update it in one place.

## 3. An easy way to book you

Venues and promoters are busy, so make booking simple:

- A booking email address that you actually check, not only a contact form
- Where you’re based and how far you’ll travel
- What you play: full band, acoustic sets, private events, weddings

## 4. An electronic press kit (EPK)

An EPK is one page that answers everything a booker or writer needs at once:

- A short bio of a few sentences, plus a longer one
- High-quality photos they’re allowed to use, ready to download
- Your best live video
- Notable shows, releases or press, if you have them
- Contact info and links

With an EPK on your site, you can send one link instead of a pile of attachments.

![An example electronic press kit page with a short bio, press photos, a download button, a live video and a booking email](/images/blog/band-epk.png "One EPK page: bio, downloadable photos, a live video and who to email for booking.")

## 5. A mailing list signup

Social media reach goes up and down, and you don’t control it. An email list is the one audience you keep. Even a simple “Get show dates in your inbox” form, connected to a free email tool, adds up over time. When you release a record or announce a hometown show, those are the people most likely to come.

## 6. Merch, if you sell it

If you sell shirts, vinyl or CDs, give them their own page. It can link to a store you already run on Bandcamp, Shopify or Big Cartel, or have a simple shop built in.

## 7. It has to work on a phone

Most people will find you on their phone, often right after a show. Your site should load quickly on cell data, have text you can read without zooming, and have buttons big enough to tap. Test it on your own phone, away from Wi-Fi.

## “Isn’t Linktree good enough?”

Link-in-bio pages are great at what they do: sending people from Instagram to other places. But they have limits:

- They rarely show up when someone searches your band’s name on Google. A real website with your name in the title and your bio on the page has a much better chance.
- Most link pages look alike, so it’s hard to show who you are.
- You can’t put an EPK, a show calendar and a mailing list together in one place that looks like your band.

Keep your link-in-bio if you like it. Just make your own site the first link on it.

## Own your name

Register your band’s domain name, like yourbandname.com, even if you aren’t ready for a full site. A .com usually costs a small yearly fee, and it means fans and bookers can always find you at an address that belongs to you.

## Quick checklist

- Your best song plays on the home page
- Show dates are current, with ticket links
- The booking email is easy to find
- An EPK page with your bio, photos and video
- A mailing list signup
- A merch page or link
- Loads fast and reads well on a phone
- Your own domain name

Wondering what a site like this takes to build? Here’s [what changes the cost of a website](/post/what-affects-website-cost).

If you’re a band or musician in Oklahoma City and want a site like this, [tell me about your project](/get-started?type=website). The form takes about five minutes, and we talk it through on a free call before you commit to anything. You can also [see sites I’ve built](/portfolio).
`,
  },
  {
    slug: 'restaurant-website-essentials',
    title: 'What Your Restaurant Website Needs to Turn Searches Into Customers',
    excerpt:
      'Hungry people decide fast. Here’s what an Oklahoma City restaurant website needs so people can find your menu, hours and location, and walk through your door.',
    publishedAt: '2026-12-21T17:50:00.000Z',
    cover: { src: '/images/blog/restaurant-website-essentials.png', alt: 'Cover: What your restaurant website needs' },
    body: `
When someone in Oklahoma City searches “tacos near me” or looks up your restaurant by name, they’re usually planning to eat soon. They want three answers fast: what you serve, whether you’re open, and how to get there. If your website makes that hard, or you don’t have one, they’ll pick the place that makes it easy.

Here’s what matters most.

## Your menu, as real text

A PDF menu or a photo of your menu board is better than nothing, but it’s hard to read on a phone, slow to load, and harder for Google to read. Put your menu on the page as text:

- Sections that match how you serve, like breakfast, plates, tacos and drinks
- Prices that are kept up to date
- Notes for dietary needs, like vegetarian or gluten-free options
- Photos of a few signature dishes

When your menu is real text, your page can show up when someone searches for a dish you’re known for.

![A restaurant website on a phone showing Open now, the address, Call, Map and Order buttons, and a text menu with prices](/images/blog/restaurant-phone.png "What a diner should see first: whether you’re open, how to reach you, and a menu they can read.")

## Hours, address and phone at the top

Put them where nobody has to scroll. Make the phone number tap-to-call and the address open in maps with one tap. Post holiday hours when they change.

Make sure these match your Google Business Profile exactly. If your site says you close at 9 and Google says 10, people stop trusting both.

![The same opening hours shown on a restaurant website and on its Google Business Profile, both marked as matching](/images/blog/restaurant-hours-match.png "Keep your hours identical on your website and your Google listing.")

## Order and reserve buttons

If you take online orders, use delivery apps or take reservations, put clear buttons for them near the top. It should take one tap to get from your home page to placing an order. If you’d rather skip delivery app fees on pickup orders, your website can send people to your own online ordering instead.

## Real photos

Good photos of your food, your dining room and your team do more than any description. Phone photos taken in good daylight work fine. Stock photos of food you don’t serve don’t help.

## Your story, in a few sentences

Say who you are: the family recipe, the neighborhood, how long you’ve been cooking. People like supporting local places, and your story is what sets you apart from a chain.

## Fast on a phone

Most restaurant searches happen on phones, often in a car or on a sidewalk, and a slow site loses people. Keep images compressed, skip video that plays by itself, and test your site on cell data.

## Your Google Business Profile matters as much as your site

For a restaurant, the Google listing is often the first thing people see, and it’s free. Keep it current:

- Correct hours, including holidays
- Links to your website and your menu
- Fresh photos
- Replies to reviews, good and bad

Your website and your Google profile work together. The profile gets you seen in map results, and the website helps people decide to come in. There’s more on this in [how to show up on Google in Oklahoma City](/post/show-up-on-google-oklahoma-city).

## “We already have Facebook”

Facebook is great for specials and updates, so keep posting. But not everyone uses it, Facebook often asks visitors to log in before they can keep scrolling, and Facebook decides who sees your posts. A website is the one place you fully control, and it’s what Google can point to when someone searches your name.

## Quick checklist

- Menu as text, with current prices
- Hours, address and a tap-to-call phone number at the top
- Order and reservation buttons
- Real photos of your food and your space
- A short story about who you are
- Loads fast on a phone
- Matches your Google Business Profile

If you run a restaurant, food truck or café in the OKC area and want a website that does all of this, [start here](/get-started?type=website). It’s a five-minute form, then a free call to talk through what you need.
`,
  },
  {
    slug: 'do-i-need-a-website-if-i-have-facebook',
    title: 'Do You Still Need a Website if Your Business Is on Facebook and Instagram?',
    excerpt:
      'Social media is great for staying in touch. Here’s what it can’t do for a small business, and when a simple website is worth it.',
    publishedAt: '2026-12-21T17:40:00.000Z',
    cover: { src: '/images/blog/do-i-need-a-website-if-i-have-facebook.png', alt: 'Cover: Do you still need a website if you have social media?' },
    body: `
For most small businesses, yes. Social media and a website do different jobs, and you need both.

Plenty of Oklahoma City businesses run on Facebook, Instagram and word of mouth, and they do fine. But many of them are also missing customers they never hear about: people who searched for what they offer, didn’t find a clear answer, and went somewhere else.

## What social media is good at

- Staying in touch with people who already follow you
- Sharing what’s new, like specials, events and recent work
- Talking with customers in comments and messages

Keep doing all of that.

## What social media can’t do

### You don’t control who sees your posts

Each platform decides how many of your followers see a post. That can change overnight, and there’s nothing you can do about it.

### It isn’t built for search

When someone searches Google for “bakery in Edmond” or “guitar lessons OKC,” the top results are usually business listings on a map and then websites. A website with clear pages about what you do, where you are and who you serve gives you a real chance to show up there. Here’s [how local search works, step by step](/post/show-up-on-google-oklahoma-city).

### Some people won’t use it

Not everyone has an account, and Facebook often asks visitors to log in before they can keep scrolling. Someone checking you out shouldn’t need an account to see your prices or hours.

### You don’t own it

Accounts get hacked, locked or suspended, and platforms change their rules. Your website and your domain name belong to you.

### It’s harder to look established

A clean website and an email address at your own domain, like hello@yourbusiness.com, tell people you’re a real, established business. That matters most to customers who haven’t met you yet.

## What a simple small business website needs

You don’t need dozens of pages. For most local businesses, five cover it:

- **Home:** what you do, who it’s for and where you are, in a sentence or two, with a clear button to call, book or buy
- **Services or products:** what you offer, with prices or a starting point if you can share them
- **About:** who’s behind the business and why people can trust you
- **Reviews:** a few real ones from customers
- **Contact:** phone, email, address, hours and a map

Then link to it everywhere: your Google Business Profile, your Instagram bio, your Facebook page and your business cards.

![A site map with a Home page linking to Services, About, Reviews and Contact pages](/images/blog/small-business-sitemap.png "Five pages cover most local businesses: Home, Services, About, Reviews and Contact.")

## When you might not need one yet

If you’re still testing an idea, or all of your work comes from people who already know you, a complete Google Business Profile and an active social page can carry you for a while. Once you want strangers to find you and choose you, a website is usually the next step.

## Make them work together

The best setup isn’t social media or a website. It’s both: social media to stay in touch and show what’s new, and a website that turns that interest into calls, bookings and sales.

![A comparison of what social media does well and what a website does well](/images/blog/social-vs-website.png "Social media keeps you in touch. Your website is the place people can find, trust and act on.")

If you’re ready for a website, [tell me about your business](/get-started?type=website). It takes about five minutes, and we talk it through on a free call before you commit to anything.
`,
  },
  {
    slug: 'show-up-on-google-oklahoma-city',
    title: 'How to Show Up on Google When People in Oklahoma City Search for What You Do',
    excerpt:
      'A plain-English guide to local search for small businesses: your Google Business Profile, reviews, your website, and the small details that help customers find you.',
    publishedAt: '2026-12-21T17:30:00.000Z',
    cover: { src: '/images/blog/show-up-on-google-oklahoma-city.png', alt: 'Cover: How to show up on Google in Oklahoma City' },
    body: `
When someone searches “plumber near me” or “wedding photographer OKC,” Google usually shows a map with a few businesses at the top, then a list of websites. Getting into those results isn’t magic, and you don’t need to pay for ads to start. Most of it comes down to giving Google clear, consistent information and earning trust from real customers.

Here’s where I’d start, in order.

![A search for plumber near me showing three businesses on a map with ratings, then website results below](/images/blog/local-search-results.png "A typical local search: a few businesses on a map, then websites below.")

## 1. Claim your Google Business Profile

This is the biggest single step for a local business, and it’s free. Your profile is what shows up in map results, and beside the search results when someone searches your business by name.

- Claim or create your profile on Google Business Profile and verify it. Google may ask for a short video or other proof that you run the business.
- Pick the most accurate main category for what you do.
- Fill in everything: hours, phone, website, services, service area and a description.
- Add real photos of your work, your space and your team, and keep adding new ones.

If you work at your customers’ locations and don’t want your home address public, you can show a service area instead of an address.

## 2. Ask for reviews, every time

Reviews help you show up in local results, and they’re what customers read before they call.

- Ask every happy customer soon after the job, while it’s fresh.
- Make it easy by sending them the review link from your profile.
- Reply to every review, good and bad. A calm, helpful reply to a bad review can earn more trust than another five-star one.

Don’t buy reviews or offer rewards for them. It’s against Google’s rules, and Google can remove those reviews.

## 3. Keep your name, address and phone the same everywhere

Google compares your business details across the web. Use the exact same business name, address and phone number on your website, your Google profile, Facebook, Yelp, Bing Places, Apple Maps and any directories you’re listed in.

![One business name, address and phone number, checked off as matching on a website, Google profile, Facebook, Yelp, Apple Maps and Bing Places](/images/blog/nap-consistency.png "Your name, address and phone should read the same everywhere you’re listed.")

## 4. Make your website say what you do and where

Your website gives Google much more to go on than your profile alone. A few things make a real difference:

- **Page titles that match what people search:** “Wedding Photographer in Oklahoma City | Your Name” says far more than “Home.”
- **A page for each main service:** a roofer with separate pages for repairs, replacements and inspections has a better chance of showing up for each one than a roofer with one page that lists all three.
- **Your city and the areas you serve,** written naturally into your text, not stuffed in.
- **Contact details as real text,** not only inside an image.
- **Fast and easy to use on a phone,** because most local searches happen on phones.

## 5. Get mentioned by other local sites

Links from other websites tell Google that people trust you. For a local business, good ones come from:

- Your local chamber of commerce or business association
- Local news, blogs and event pages
- Suppliers, partners and venues you work with
- Local teams or events you sponsor

## 6. Set up Google Search Console

Google Search Console is free. It shows which searches you appear for, how often people click, and any problems Google finds on your site. Set it up once and check it every month.

## Give it time

Local search takes patience. These steps add up over weeks and months, not days. The businesses that do well are usually the ones that keep their profile current, keep asking for reviews and keep their website accurate.

Wondering what a website like that takes? Here’s [what changes the cost of a website](/post/what-affects-website-cost). If you’d like help with the website part, [tell me about your project](/get-started). I build every site with these basics in place from day one.
`,
  },
  {
    slug: 'what-affects-website-cost',
    title: 'How Much Does a Website Cost? What Actually Changes the Price',
    excerpt:
      'Website quotes can be far apart and hard to compare. Here’s what really drives the cost of a small business website, the ongoing costs to plan for, and what to ask before you hire anyone.',
    publishedAt: '2026-12-21T17:20:00.000Z',
    cover: { src: '/images/blog/what-affects-website-cost.png', alt: 'Cover: What changes the cost of a website' },
    body: `
“How much does a website cost?” is usually the first question people ask, and the honest answer is that it depends on what the site needs to do. Two quotes for “a website” can be far apart because they’re quoting different things.

Here’s what actually changes the price, so you can compare quotes and know what you’re paying for.

![Three example websites from a one-page site, to a small business site, to a store or booking site, on a scale from smaller job to bigger job](/images/blog/website-cost-spectrum.png "The more pages and features a site needs, the bigger the job.")

## What changes the cost

### How many pages, and what’s on them

A one-page site with your info and a contact button is a smaller job than a ten-page site with a page for every service. More pages means more design, more writing and more testing. For most local businesses, [about five pages cover it](/post/do-i-need-a-website-if-i-have-facebook).

### Who writes the words and takes the photos

Content is often the slowest part of a project. If your text and photos are ready, things move faster. If you need help writing about what you do or finding photos, that takes extra time.

### Custom design or a template

A template is quicker and cheaper, but your site will look like others that use it. A custom design is built around your business and your brand. There’s a middle ground too: a solid starting layout adjusted to fit you.

### Features

Every feature adds work. Common ones include:

- An online store and checkout
- Booking or scheduling
- Online ordering
- Customer accounts or a members area
- Forms that do more than send an email
- Connections to tools you already use, like your calendar, payments or customer list

A site that shares information is a different project from one that people log into or buy from.

### Moving an old site

Rebuilding an existing site means moving your content over and making sure you keep the Google rankings you already have. That’s worth doing carefully.

## Costs after launch

Plan for these, whoever builds your site:

- **Domain name:** usually a small yearly fee for a .com
- **Hosting:** where your site lives online. Simple sites can cost very little to host, while stores and apps need more.
- **Email:** a professional address at your own domain is usually a monthly fee per person.
- **Tools:** booking, store or newsletter services may have their own monthly fees.
- **Updates and care:** someone has to keep the site updated, backed up and working. You can do it yourself, pay as you go, or use a monthly care plan.

Ask any web designer to list these up front, so nothing surprises you later.

![A list of ongoing website costs: domain name, hosting, email, tools, and updates and care, with how often each is usually paid](/images/blog/costs-after-launch.png "Ongoing costs to plan for after your site goes live.")

## Questions to ask before you hire anyone

- What exactly is included, and what costs extra?
- Who owns the domain, the site and the content when we’re done?
- How many rounds of changes are included?
- How long will it take, and what do you need from me?
- What happens if something breaks after launch?
- Can I update simple things myself, like hours, a menu or show dates?
- Can I see sites you’ve built?

## Red flags

- A price with no list of what’s included
- Your domain registered in their name, or no way to get your files if you leave
- No way for you to change simple things yourself
- Promises like “guaranteed first page on Google”

## How I put together a quote

My [starting prices are on the services page](/services), so you can see what fits before we talk. To get an exact quote, [fill out a short project form](/get-started), which takes about five minutes. Then we go over what you need on a free call, with no pressure to commit, and you get a written price for exactly what we talked about. If we move forward, you can follow the project, share files and pay invoices in your own client portal.
`,
  },
]
