import { rateLimit } from '@/lib/portal/db'
import { ADMIN_EMAIL, sendEmail } from '@/lib/portal/notify'

/**
 * The /contact page form. It used to send through EmailJS's Gmail service, which
 * stopped sending in November 2026, so messages never arrived. It now sends from
 * PORTAL_FROM_EMAIL via Resend, the same path the Get Started form uses:
 * 1. the message to Felipe (reply-to the visitor, so "Reply" answers them)
 * 2. a thank-you copy to the visitor (best effort)
 * The form only says "sent" when step 1 was accepted.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }

  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (clean(body.website_url, 200)) return Response.json({ ok: true })

  const name = clean(body.name, 120)
  const email = clean(body.email, 200)
  const message = clean(body.message, 5000)
  if (!name || !message || !EMAIL_RE.test(email)) {
    return Response.json({ error: 'Please fill in your name, a valid email and a message.' }, { status: 400 })
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  try {
    if (!(await rateLimit(`contact:${ip}`, 5, 60 * 60))) {
      return Response.json({ error: 'Too many messages. Please email me directly.' }, { status: 429 })
    }
  } catch (err) {
    // A storage hiccup shouldn't cost a real message
    console.error('[contact] rate limit check failed', err)
  }

  const first = name.split(' ')[0] || 'there'
  const sent = await sendEmail(ADMIN_EMAIL, `New message from ${name} (contact form)`, `${name} sent a message from felipecantujr.com/contact. Reply to this email to answer them.`, undefined, undefined, {
    replyTo: email,
    sections: [{ title: 'Message', rows: [['Name', name], ['Email', email], ['', message]] }],
    plainText: `New contact form message\n\nName: ${name}\nEmail: ${email}\n\n${message}`,
  })
  if (!sent) {
    return Response.json({ error: 'Could not send your message' }, { status: 502 })
  }

  const intro = `Hi ${first},\n\nThanks for reaching out. I read every message myself and I'll get back to you soon, usually within 24 hours.\n\nHere's a copy of what you sent me.`
  const outro = `Want to add something? Just reply to this email.\n\nTalk soon,\nFelipe Cantu Jr`
  const confirmationSent = await sendEmail(email, `Thanks, ${first}: I got your message`, intro, 'https://felipecantujr.com/portfolio', 'See my recent work', {
    replyTo: ADMIN_EMAIL,
    sections: [{ title: 'Your message', rows: [['', message]] }],
    outro,
    brandLine: 'Web design & development',
    linkFallback: false,
    plainText: `${intro}\n\n${message}\n\n${outro}\n\nSee my recent work: https://felipecantujr.com/portfolio`,
  })

  return Response.json({ ok: true, confirmationSent })
}
