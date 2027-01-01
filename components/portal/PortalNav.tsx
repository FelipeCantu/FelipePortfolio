'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import {
  FiChevronDown, FiDollarSign, FiExternalLink, FiFileText, FiFolder, FiHome, FiInbox, FiLogOut, FiSettings, FiStar, FiUser, FiUsers,
} from 'react-icons/fi'

const ICONS = {
  home: FiHome, inbox: FiInbox, clients: FiUsers, money: FiDollarSign, star: FiStar, project: FiFolder, invoice: FiFileText, settings: FiSettings, user: FiUser,
}

export interface NavItem {
  href: string
  label: string
  icon: keyof typeof ICONS
  exact?: boolean
  /** Other paths that belong to this item, such as a project page under Clients */
  also?: string[]
  count?: number
}

interface Props {
  home: string
  label: string
  items: NavItem[]
  /** Settings or account page, kept in the menu beside sign out */
  account: NavItem
  name: string
  signOut: () => Promise<void>
  layout: 'top' | 'side'
}

/**
 * The signed-in portal's only navigation: it replaces the website's top bar and
 * menu (see `.portal-nav` in globals.css). Phones get a bar along the bottom with
 * every page in reach; account, website and sign out share one menu.
 */
export default function PortalNav({ home, label, items, account, name, signOut, layout }: Props) {
  const pathname = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)
  const within = (base: string) => pathname === base || pathname.startsWith(`${base}/`)
  const isCurrent = (i: NavItem) => (i.exact ? pathname === i.href : within(i.href)) || !!i.also?.some(within)

  // The menu closes on a page change, a click elsewhere, or Escape
  useEffect(() => { menu.current?.removeAttribute('open') }, [pathname])
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) menu.current?.removeAttribute('open')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !menu.current?.open) return
      menu.current.removeAttribute('open')
      menu.current.querySelector('summary')?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const AccountIcon = ICONS[account.icon]
  const accountLinks = (
    <>
      <Link href={account.href} aria-current={isCurrent(account) ? 'page' : undefined} className="portal-menu-item">
        <AccountIcon aria-hidden="true" /> {account.label}
      </Link>
      <Link href="/" className="portal-menu-item"><FiExternalLink aria-hidden="true" /> Back to website</Link>
      <form action={signOut}>
        <button type="submit" className="portal-menu-item w-full"><FiLogOut aria-hidden="true" /> Sign out</button>
      </form>
    </>
  )

  return (
    <div className={clsx('portal-nav', layout === 'side' && 'portal-nav-side')}>
      <header className="portal-bar">
        <Link href={home} aria-label="Portal home" className="portal-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/mainwlogo-96.png" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
          <span className="font-display text-base font-bold tracking-tight">Felipe Cantu Jr</span>
        </Link>
        <nav aria-label={label} className="portal-links">
          <ul>
            {items.map((i) => {
              const Icon = ICONS[i.icon]
              return (
                <li key={i.href}>
                  <Link href={i.href} aria-current={isCurrent(i) ? 'page' : undefined} className="portal-link">
                    <Icon className="portal-link-icon" aria-hidden="true" />
                    <span>{i.label}</span>
                    {!!i.count && <span className="section-count">{i.count}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <details ref={menu} className="portal-account">
          <summary>
            <FiUser aria-hidden="true" />
            <span className="max-w-[10rem] truncate max-sm:max-w-[6.5rem]">{name}</span>
            <FiChevronDown className="portal-chevron" aria-hidden="true" />
          </summary>
          <div className="portal-menu">{accountLinks}</div>
        </details>
        {layout === 'side' && <div className="portal-side-foot">{accountLinks}</div>}
      </header>
    </div>
  )
}
