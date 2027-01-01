'use client'
import { useEffect, useRef } from 'react'

/**
 * Marks a conversation as read once it's actually on screen. Messages sit behind a tab,
 * so opening the project alone must not clear the unread count.
 */
export default function MarkRead({ action }: { action: () => Promise<void> }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      seen.disconnect()
      action().catch(() => {}) // stays unread; the next visit tries again
    })
    seen.observe(ref.current)
    return () => seen.disconnect()
    // Once per visit: the bound action is a new function on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <span ref={ref} className="block h-px" aria-hidden="true" />
}
