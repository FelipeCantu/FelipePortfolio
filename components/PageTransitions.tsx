'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { canTransition, navigateForTransition } from '@/lib/viewTransition'

/**
 * Site-wide page change: the old page lifts away and the new one paints in
 * top to bottom (CSS under `html.vt-page` in globals.css), the same "load and
 * paint" the portfolio monitor uses.
 *
 * One capture-phase listener catches plain left clicks on internal links. It
 * prevents the default before next/link sees the click, so Link skips its own
 * navigation while the link's own onClick (e.g. closing the mobile drawer)
 * still runs. Project morphs (`data-morph`), new tabs, downloads, same-page
 * links, files and API routes are left alone.
 *
 * Also renders the route marker that navigateForTransition() waits for.
 */
export default function PageTransitions() {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest?.('a[href]')
      if (!(link instanceof HTMLAnchorElement)) return
      if (link.hasAttribute('data-morph') || link.hasAttribute('download')) return
      if (link.target && link.target !== '_self') return

      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname) return
      if (/^\/(api|studio)(\/|$)/.test(url.pathname) || /\.[a-z0-9]+$/i.test(url.pathname)) return
      if (!canTransition()) return

      e.preventDefault()
      const root = document.documentElement
      root.classList.add('vt-page')
      const transition = document.startViewTransition(() =>
        navigateForTransition(router, url.pathname + url.search + url.hash)
      )
      transition.finished.finally(() => root.classList.remove('vt-page'))
    }

    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [router])

  return <span hidden data-route-marker="" data-route={pathname} />
}
