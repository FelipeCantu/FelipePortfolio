import type { useRouter } from 'next/navigation'

type Router = ReturnType<typeof useRouter>

/** True when a page change may animate: the browser supports it and the visitor allows motion. */
export function canTransition() {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Pushes `href` and resolves once the next route is in the DOM, so the
 * browser snapshots the real new page. <PageTransitions> keeps a marker with
 * the current pathname in the layout; any change to it (the target, or a
 * redirect elsewhere) counts as arrived. Gives up after 2.5 s so a slow fetch
 * never freezes the old page.
 */
export function navigateForTransition(router: Router, href: string) {
  const current = () => document.querySelector<HTMLElement>('[data-route-marker]')?.dataset.route
  const from = current()

  return new Promise<void>((resolve) => {
    const done = () => {
      observer.disconnect()
      window.clearTimeout(timer)
      resolve()
    }
    const observer = new MutationObserver(() => {
      if (current() !== from) done()
    })
    const timer = window.setTimeout(done, 2500)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-route'] })
    router.push(href)
  })
}
