import Image from 'next/image'
import { FiEdit2, FiLock, FiMail, FiMapPin, FiMessageCircle } from 'react-icons/fi'
import { encodePlan, planHas, planPages, type Plan } from '@/lib/plan'

const PAGE_NAMES = ['Home', 'Services', 'Prices', 'Gallery', 'About', 'Team']
const TIMES = ['9:00', '10:30', '1:15', '2:00']

/**
 * A sample website that gains a part for every pick (a made-up hair salon, like the demo on the
 * homepage). Same verb as the portfolio monitor: a load line runs, then the part paints in top to
 * bottom. Purely a picture: the picks and the receipt say the same in words, so it is hidden from
 * screen readers. Sizes are in `--px`, a pixel of a 560px wide drawing, so it scales as one piece.
 */
export default function PlanPreview({ plan }: { plan: Plan }) {
  const on = (id: string) => planHas(plan, id)
  const pages = planPages(plan)
  const links = PAGE_NAMES.slice(0, pages)
  const more = pages - links.length

  return (
    <div className="ps" aria-hidden="true">
      <div className="ps-in">
        <div className="ps-frame">
          <div className="ps-bar">
            <FiLock className="ps-lock" />
            <span>yourbusiness.com</span>
            <span key={encodePlan(plan)} className="load-line" />
          </div>
          <div className="ps-site">
            <div className="ps-nav">
              <span className="ps-brand">Juniper Hair</span>
              {pages > 1 && (
                <span className="ps-links">
                  {links.map((l, i) => <span key={l} className="ps-link" data-current={i === 0}>{l}</span>)}
                  {more > 0 && <span className="ps-link" key={more}>+{more}</span>}
                </span>
              )}
            </div>

            <div className="ps-hero">
              <Image src="/images/services-salon.webp" alt="" fill sizes="(min-width: 1024px) 330px, 60vw" priority className="object-cover" />
              <div className="ps-headline" data-edit={on('edit')}>
                Good hair,<br />no rush.
                <span className="ps-edit ps-part" data-on={on('edit')}><FiEdit2 /> Edit text</span>
              </div>
            </div>

            <div className="ps-side">
              <div className="ps-panel ps-part" data-on={!on('calendar')}>
                <p className="ps-h">Ask for a time</p>
                <span className="ps-field">Your name</span>
                <span className="ps-field">Email</span>
                <span className="ps-field ps-field-tall">What would you like done?</span>
                <span className="ps-btn">Send</span>
              </div>
              <div className="ps-panel ps-part" data-on={on('calendar')}>
                <p className="ps-h">Book a time</p>
                <div className="ps-days">
                  {['Thu 14', 'Fri 15', 'Sat 16'].map((d) => (
                    <span key={d} data-picked={d.startsWith('Sat')}>{d.slice(0, 3)}<b>{d.slice(4)}</b></span>
                  ))}
                </div>
                <div className="ps-times">
                  {TIMES.map((t) => <span key={t} data-picked={t === '2:00'}>{t}</span>)}
                </div>
                <span className="ps-btn">Book Sat, 2:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="ps-card ps-mail ps-part" data-on={on('emails')}>
          <FiMail className="ps-icon" />
          <span><b>Booked, Dana.</b> We’ll remind you Friday.</span>
        </div>
        <div className="ps-card ps-google ps-part" data-on={on('google')}>
          <FiMapPin className="ps-icon" />
          <span><b>Juniper Hair</b>Hair salon, open now<br /><i>Website</i><i>Directions</i></span>
        </div>
        <div className="ps-card ps-people ps-part" data-on={on('customers')}>
          <b>Customers</b>
          <span><em>D</em>Dana<small>Sat 2:00</small></span>
          <span><em>M</em>Marcus<small>Jan 9</small></span>
        </div>
        <div className="ps-card ps-chat ps-part" data-on={on('chat')}>
          <span>Do you do kids’ cuts?</span>
          <span><FiMessageCircle /> Yes, from age 3.</span>
        </div>
      </div>
    </div>
  )
}
