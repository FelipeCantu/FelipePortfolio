'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from './Sidebar'
import HamburgerButton from './HamburgerButton'

export default function SidebarShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const button = useRef<HTMLButtonElement>(null)
  const page = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => { setOpen(false) }, [pathname])

  // Escape closes the menu and hands focus back to the button that opened it
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // While the menu is open: freeze the page behind it and take it out of the tab
  // order, and close it if the viewport grows to the desktop layout (lg), where
  // the menu no longer exists
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const behind = page.current
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    behind?.setAttribute('inert', '')
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onChange = () => { if (desktop.matches) setOpen(false) }
    desktop.addEventListener('change', onChange)
    return () => {
      root.style.overflow = prevOverflow
      behind?.removeAttribute('inert')
      desktop.removeEventListener('change', onChange)
    }
  }, [open])

  return (
    <>
      {/* Before the menu in the DOM, so Tab goes from the button straight into it */}
      <HamburgerButton ref={button} open={open} onClick={() => setOpen(o => !o)} />

      {/* Scrim behind the menu */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[1299] bg-black/70 transition-opacity duration-300 lg:hidden ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={close}
      />

      <Sidebar open={open} onClose={close} />

      <div ref={page}>{children}</div>
    </>
  )
}
