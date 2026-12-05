'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { canTransition, navigateForTransition } from '@/lib/viewTransition'

type TransitionLinkProps = Omit<React.ComponentProps<typeof Link>, 'href'> & { href: string }

/**
 * A Link that morphs shared elements (same `view-transition-name` on both
 * pages, e.g. a project's frame) into the next page with the View
 * Transitions API. Plain navigation without browser support, under reduced
 * motion, and for modified or middle clicks. `data-morph` tells the
 * site-wide page transition (<PageTransitions>) to leave these clicks alone.
 */
export default function TransitionLink({ href, onClick, ...props }: TransitionLinkProps) {
  const router = useRouter()

  return (
    <Link
      href={href}
      data-morph=""
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        if (!canTransition()) return
        e.preventDefault()
        document.startViewTransition(() => navigateForTransition(router, href))
      }}
      {...props}
    />
  )
}
