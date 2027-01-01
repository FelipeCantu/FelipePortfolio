import type { Metadata } from 'next'
import Link from 'next/link'

/**
 * Keep this page true to the code. If a form, tracking tool or outside service is
 * added, removed or changed, update the matching section and UPDATED.
 */
const UPDATED = 'January 1, 2027'
const EMAIL = 'felipe@felipecantujr.com'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What felipecantujr.com and its client portal collect, why, who helps store it, and how to see or delete your information.',
  alternates: { canonical: 'https://felipecantujr.com/privacy' },
  openGraph: {
    title: 'Privacy Policy | Felipe Cantu Jr',
    description: 'What this website and its client portal collect, why, and how to see or delete your information.',
    url: 'https://felipecantujr.com/privacy',
  },
}

const SERVICES: Array<{ name: string; job: string; href: string }> = [
  { name: 'Vercel', job: 'hosts the website and stores files uploaded to the client portal', href: 'https://vercel.com/legal/privacy-policy' },
  { name: 'Upstash', job: 'stores project requests and client portal records', href: 'https://upstash.com/trust/privacy' },
  { name: 'Resend', job: 'sends email from the forms and the portal', href: 'https://resend.com/legal/privacy-policy' },
  { name: 'Stripe', job: 'handles card payments and saved cards', href: 'https://stripe.com/privacy' },
  { name: 'Google Analytics', job: 'counts visits and shows how the site is used', href: 'https://policies.google.com/privacy' },
  { name: 'Sanity', job: 'delivers portfolio images and content', href: 'https://www.sanity.io/legal/privacy' },
  { name: 'Cal.com', job: 'handles call bookings, if you follow a booking link', href: 'https://cal.com/privacy' },
]

const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">
    {children}
  </a>
)

export default function PrivacyPage() {
  return (
    <div className="container-page page-top section-y">
      <article className="prose-pt mx-auto max-w-[44rem] [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-6">
        <h1 className="text-h1">Privacy Policy</h1>
        <p>Last updated {UPDATED}</p>
        <p>
          This policy covers felipecantujr.com and its client portal. I&apos;m Felipe Cantu Jr, a web designer and developer in Oklahoma City,
          Oklahoma. I collect what I need to answer you and do the work, and I don&apos;t sell your personal information.
        </p>

        <h2>What I collect</h2>
        <h3>When you contact me</h3>
        <p>
          The contact form sends me your name, email and message. The Get Started form also asks about your business, phone number, current
          website, project, budget and timing. Most of those questions are optional.
        </p>
        <p>
          <strong>The Get Started form saves as you go.</strong> Once you pass the contact step, your answers so far are sent to me even if you
          don&apos;t finish, and I may follow up with you. Your answers are also kept in your own browser for up to 14 days so you can come back
          to them. Choosing &ldquo;Start over&rdquo; clears the copy in your browser, but not what was already sent.
        </p>
        <h3>When you use the client portal</h3>
        <p>
          The portal stores your name, contact details, messages, files, project details, proposals, agreements, invoices and payment status. When
          you sign an agreement, it also records your typed name, email, the time, your IP address and your browser type as proof of the signature.
          Passwords are stored in a scrambled form that I can&apos;t read.
        </p>
        <p>
          Card payments go through Stripe. I can see the card brand and last four digits of a card you save, but never the full number.
        </p>
        <h3>When you visit</h3>
        <p>
          Google Analytics uses cookies to record things like the pages you view, your device and browser, your approximate location and how you
          found the site. My host and the services below also receive your IP address, as any website does. I use IP addresses to limit spam and
          repeated sign-in attempts, and one is saved with each project request.
        </p>

        <h2>How I use it</h2>
        <ul>
          <li>To reply to you, prepare proposals and follow up on a request you started</li>
          <li>To do the work, share files, send invoices and keep you updated</li>
          <li>To protect the site, prevent spam and fix problems</li>
          <li>To understand which pages are useful</li>
          <li>To keep tax, payment and contract records</li>
        </ul>

        <h2>Who helps me store or process it</h2>
        <p>These companies handle information for the jobs listed here, under their own privacy policies:</p>
        <ul>
          {SERVICES.map(({ name, job, href }) => (
            <li key={name}>
              <Ext href={href}>{name}</Ext>: {job}
            </li>
          ))}
        </ul>
        <p>I may also share information if the law requires it, or to protect someone&apos;s safety or legal rights.</p>

        <h2>Cookies and your choices</h2>
        <ul>
          <li>The client portal uses one cookie to keep you signed in. It doesn&apos;t work without it.</li>
          <li>
            Google Analytics sets its own cookies. You can block them in your browser or use{' '}
            <Ext href="https://tools.google.com/dlpage/gaoptout">Google&apos;s opt-out add-on</Ext>, and the site will still work.
          </li>
          <li>Portal clients can turn off optional emails on their account page.</li>
        </ul>

        <h2>How long I keep it</h2>
        <p>
          I keep requests, messages and project records while I need them to answer you, do the work or meet tax and legal duties. They
          aren&apos;t deleted automatically, so you can ask me to delete yours at any time.
        </p>

        <h2>See, correct or delete your information</h2>
        <p>
          Email <a href={`mailto:${EMAIL}`} className="text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">{EMAIL}</a> and
          tell me what you&apos;d like. I may need to confirm it&apos;s you first, and I may have to keep some records, such as invoices and signed agreements.
        </p>

        <h2>Security</h2>
        <p>
          The site uses an encrypted connection, and portal files and projects are only shown to the client they belong to and to me. No website
          can promise perfect security. If a problem affects your information, I&apos;ll tell you as the law requires.
        </p>

        <h2>Children</h2>
        <p>This site is for businesses and adults. It isn&apos;t meant for children under 13, and I don&apos;t knowingly collect their information.</p>

        <h2>Changes and questions</h2>
        <p>
          If this policy changes, I&apos;ll update this page and the date at the top. For anything else, <Link href="/contact" className="text-accent-light underline decoration-accent/40 underline-offset-4 hover:text-white">send me a message</Link>.
        </p>
      </article>
    </div>
  )
}
