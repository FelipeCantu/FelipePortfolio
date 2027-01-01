# Client Portal

A private portal at **felipecantujr.com/portal** where clients follow their project and Felipe runs it from **/portal/admin**.

## What clients get

- **Overview**: a "Waiting on you" list (reviews, requests, unread messages, invoices to pay), progress, balance due and recent activity
- **Project page**: milestone timeline, overall progress, preview/live site links
- **Approvals**: approve a deliverable or request changes with a note
- **Files**: download deliverables; upload their own files (drag and drop, up to 500 MB) or share links (Figma, Drive…)
- **Needed from you**: a checklist of what you need from them (logo, copy, hosting access…)
- **Messages**: one thread per project
- **Invoices**: list, printable or PDF invoice, **Pay now** through Stripe Checkout (card, Apple Pay, Google Pay)
- Sign-in with email and access code, or a one-click link. Sessions last 30 days.

## What you get (/portal/admin)

- Dashboard: **Needs you** (unread messages, change requests, overdue milestones and invoices, most urgent first), active projects, money owed and received, and recent client activity
- Clients: everyone you work with, and the form to add a new one
- Navigation is one menu (`components/portal/PortalNav.tsx`): down the left side on computers, along the bottom on phones. It replaces the public site's bar and menu once someone is signed in. Add a page to it in the two portal layouts
- Project pages are split into tabs (Overview, Messages, Files, Billing, Access, Settings). A number on a tab means something in it is waiting. Links like `/portal/admin/projects/x#files` open the right tab (`components/portal/Sections.tsx`). Messages count as read once the Messages tab is opened
- Create a client, which generates an access code, a sign-in link and a ready-to-send text message. A new code can be generated at any time (this signs the client out everywhere).
- Projects from templates (website, web app or redesign, each with 7 milestones and starter requests), or a blank one
- Milestones: start, complete, reopen, reorder, delete
- Upload files or share links, with "needs client approval"; ask for review again after changes
- Invoices with line items (fractional hours are fine): save as a draft, send, mark paid (for cash or Zelle), void, print

## Setup (one time, about 10 minutes)

1. **Database**: Vercel → felipe-portfolio → Storage → *Upstash for Redis* (free) → connect to the project. This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. **File storage**: Storage → *Blob* → create a **private** store → connect. This sets `BLOB_READ_WRITE_TOKEN`.
3. **Environment variables** (Settings → Environment Variables):
   | Name | Value |
   |---|---|
   | `PORTAL_SECRET` | a random string of 32 or more characters (`openssl rand -base64 48`) |
   | `ADMIN_SECRET` | already set; it is your admin password |
   | `STRIPE_SECRET_KEY` | already set; turns on **Pay now** |
   | `STRIPE_PORTAL_WEBHOOK_SECRET` | *(recommended)* Stripe → Developers → Webhooks → add `https://felipecantujr.com/api/portal/stripe-webhook`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded` |
   | `RESEND_API_KEY`, `PORTAL_FROM_EMAIL` | *(optional)* email notifications through resend.com, e.g. `Felipe Cantu <portal@felipecantujr.com>` |
   | `NEXT_PUBLIC_BOOKING_URL` | *(optional)* Calendly or Cal.com link for a "Book a call" button |
   | `LEADS_API_KEY` | *(for Anakupto)* a random string (`openssl rand -base64 32`). Set the **same value** on the Anakupto project so its Start form can save requests here |
4. Redeploy, go to `/portal/admin`, sign in with `ADMIN_SECRET` and add your first client.

With Resend set up, these emails go out automatically: invites; to clients for new messages, files ready for review, invoices, completed milestones and status changes to review or complete; to you for client messages, approvals or change requests, uploads and payments.

## Local development

```bash
PORTAL_DEV_MEMORY=1 PORTAL_SECRET=dev-secret-at-least-32-characters-long ADMIN_SECRET=dev npm run dev
```
`PORTAL_DEV_MEMORY=1` keeps data in memory, so it is lost on restart. Uploads still need `BLOB_READ_WRITE_TOKEN` (`vercel env pull`).

## Security notes

- Access codes are stored as scrypt hashes, and sessions are HMAC-signed httpOnly cookies
- Admin sessions last 12 hours, or 30 days in a browser where "Keep me signed in" was ticked. Changing `ADMIN_SECRET` (and redeploying) signs out every browser
- Two-step sign-in for the admin: turn it on in Settings with an authenticator app. It also protects the Stripe tools at `/admin`. Turning it on signs out every other admin browser. Backup codes work once each. Lost the phone and the codes? Delete the Redis key `portal:admin-two-step` in the Upstash dashboard. Changing `PORTAL_SECRET` also means deleting that key and setting it up again
- Login is rate-limited (10 attempts per 15 minutes per IP; 8 for admin)
- Every page, action and download checks that the project belongs to the signed-in client
- Files are private blobs that are only served through `/api/portal/files/…` after an access check, sandboxed so uploaded HTML or SVG can't run
- Stripe payments are checked against Stripe on return and through the signed webhook

## Code map

```
lib/portal/        kv (Redis), db (data model), session (auth), payments, notify, blob, format, types
app/portal/        client area: login, access link, (client)/ overview · projects · invoices, actions.ts
app/portal/admin/  admin area: login, (app)/ dashboard · clients · projects · invoices, actions.ts
app/api/portal/    upload (Blob tokens), files (downloads), stripe-webhook
components/portal/ shared UI
```


## Added November 2026

- **Proposals** (project page → Proposals): a priced quote with up to three options and a "valid until" date. The client picks one and accepts by typing their name. Acceptance sets the project price and, unless you untick them, sends the agreement for signature and the deposit invoice.
- **Change requests**: extra work outside the agreed scope, with a price and optional extra days. The client approves or declines. Approved changes are added to the project price, and are invoiced right away or rolled into the remaining balance.
- **Site previews**: share a preview or staging link. The client views it inside the portal at computer, tablet and phone widths, then approves it to go live or requests changes. The link must open without a login (for a protected Vercel preview use its shareable link).
- **Support requests**: clients on a care plan or with a completed project open tracked requests (type, urgency, page link). You reply and move them through Open → In progress → Waiting on client → Resolved.
- **Extra contacts** (client page): more people on one client account, each with their own sign-in. Everyone sees the same projects and invoices.
- **Email settings** (client account page): each person chooses messages, files & previews, invoices & agreements, and progress updates. The account owner always gets invoices.
- **Weekly progress emails**: Mondays, from the daily cron job. Skips projects that are completed, on hold or have nothing to report. Switch off for everyone in Settings, or per project.
- **Income** (admin tab): received per month and per client for any year, and a CSV download for taxes. The JSON backup of all portal data (no passwords, no uploaded files) is in Settings → Security & backup.
- **Care plan auto-pay**: the client saves a card on Stripe's page; each month's care-plan invoice is then charged automatically with a receipt email. A failed charge falls back to a normal invoice email and shows on your dashboard. Add the Stripe webhook event `checkout.session.completed` (already used for payments) so a saved card is recorded even if the client closes the tab.

Code: `lib/portal/deals.ts` (accepting proposals, approving changes), `weekly.ts`, `income.ts`, `people.ts` (who gets which email), `app/portal/admin/more-actions.ts`.

## Added December 2026: requests that don't get lost

- **The question comes first.** Get Started opens with "What are you trying to solve?" (tap-to-add starters plus a text box), then "How can I reach you?" (name, email, phone, and Email / Text / Phone call). The email is checked for a real format; choosing Text or Phone call requires a phone number with an area code.
- **Saved after the contact step.** Those answers are saved right away as an **Unfinished** request in Requests. If they finish, the same request is completed (no duplicate). Progress is also kept in their browser for 14 days, so a refresh or a closed tab picks up where they left off.
- **Unfinished follow-ups.** The daily cron job sends you one email listing requests that have sat unfinished for over an hour (each one once), with their contact details and what they're trying to solve. They also show on the dashboard.
- **Anakupto requests land here too.** Anakupto's Start form sends its answers to `/api/portal/leads` from its server with the shared `LEADS_API_KEY`. They're tagged "Anakupto", show the band name, what they need and their preferred contact method, and convert to a client like any other request. Anakupto visitors get their confirmation email from the portal (`PORTAL_FROM_EMAIL`). Without the key, a request can't claim to be from Anakupto.
- Request page: Email, **Text** and Call buttons.
- **Free audit, reworked.** It's offered when someone taps "My website looks outdated", "My site isn't bringing in customers" or "Something on my site is broken or slow" (and by a link under the project types), not above the first question. The audit is three steps: what's wrong, how to reach you, which site. Convert it to a client (no price), then share the video on the project's Files; they watch it in their portal and you can send a proposal for the fixes from the same project.
- **Anakupto band site check.** The same idea for bands: offered after matching answers on Anakupto's Start form, or directly at `anakupto.vercel.app/start?check=1` (handy in outreach messages). It arrives here as a **Band Site Check** (portal type `audit`) with the link to their site, Linktree, EPK or Spotify.

Code: `app/api/portal/leads/route.ts` (partial/final saves, the Anakupto key), `lib/portal/intake.ts` (`cleanIntake(…, { partial })`, `CONTACT_METHODS`, `MUSIC_NEEDS`), `lib/portal/unfinishedLeads.ts`, `components/ClientIntakeWizard.tsx`.

## Today's outreach

**Leads → Today's outreach** (`/portal/admin/requests/today`) is a daily to-do list for people you reach out to. The portal never follows, comments or messages anyone: you do that in the app, then tick it off here.

1. **Follow and comment.** Leads whose profile link is on Instagram, Facebook, TikTok, LinkedIn or Bandcamp start here, at most 5 new people a day.
2. **Send a first message**, 2 days later. Each card has a message to edit and copy. "Save draft" keeps your wording.
3. **Follow up** if there's no answer after 5 days. Leads you already contacted (by email, for example) go straight here.
4. **They replied** moves someone to the top of the list.

A lead shows up when its follow-up date is today or earlier. The daily follow-up email links to this page. Code: `lib/portal/outreach.ts` (`outreachStep`, `outreachPlan`, limits and message templates), `components/portal/admin/OutreachCard.tsx`.

## Website stats for care-plan clients (Google Analytics)

Care-plan clients see **"Your website, last 30 days"** on their project page: visitors (and the change from the 30 days before), pages viewed, the 5 most visited pages, how people found them, phone vs. computer, and the links visitors clicked (Spotify, tickets, Instagram…). It's read from their Google Analytics 4 property; Firebase Analytics projects are GA4 properties too. Numbers are cached for 6 hours. The card only shows while the care plan is active, and never shows an error to the client (you see problems on the admin project page).

**Full stats page** (`/portal/projects/[id]/stats`, from the card's **See all stats** button): 7 days / 30 days / 90 days / 12 months, live visitors right now, visitors per day (per month for 12 months) with a hover/keyboard tooltip and a table view, new vs returning, pages viewed, average visit, leads & actions (GA4 key events: forms, phone taps, bookings…), online sales (revenue, orders, average order, best sellers; shown only when the site sends purchase data), top 10 pages, how people found the site plus the specific sites that sent visitors, cities and countries, devices, links clicked. Sections the site doesn't track are left out or say what to set up. Same page for you at `/portal/admin/projects/[id]/stats` (with plain-language errors), linked from **Open full stats** in the Website stats panel.

**Your dashboard** shows **Care-plan websites · last 30 days**: one row per care-plan project with visitors, the change (a drop of 30% or more is flagged), leads and sales, or **Connect stats** if it isn't connected yet.

### One-time setup (about 10 minutes)
1. Go to **console.cloud.google.com**, create a project (e.g. "felipe-portal").
2. **APIs & Services → Library**: enable **Google Analytics Data API**.
3. **IAM & Admin → Service accounts → Create service account** (e.g. "portal-stats"). It needs no roles. Open it → **Keys → Add key → Create new key → JSON**. A `.json` file downloads. Keep it private.
4. Vercel → felipe-portfolio → Settings → Environment Variables: add **`GA_SERVICE_ACCOUNT`** and paste the whole contents of that JSON file (base64 of it also works). Production, then redeploy.

### For each client
1. In their Google Analytics: **Admin → Property access management → + → Add users**, enter the service account email (shown, with a Copy button, on the admin project page under **Website stats**), role **Viewer**.
2. Copy the **Property ID** (Admin → Property details; for Firebase: Project settings → Integrations → Google Analytics). Paste it on the admin project page and click **Connect & check**. It tells you right away if Google says no and what to fix.

The demo client's care-plan project uses the property ID `demo`, which shows sample numbers. Type `demo` on any care-plan project to preview the card.

Code: `lib/portal/analytics.ts` (Google sign-in with the service account, one batch request, plain-language labels, cache), `components/portal/WebsiteStatsCard.tsx`, `components/portal/admin/AdminAnalyticsPanel.tsx`, actions in `app/portal/admin/more-actions.ts`.
