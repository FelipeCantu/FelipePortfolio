'use client'
import { useEffect, useRef } from 'react'

/** Keeps a scrolling message list at its newest message: on load, when one arrives, and when its tab is opened. */
export default function ScrollToEnd({ children, count, ...props }: React.ComponentProps<'ol'> & { count: number }) {
  const ref = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const toEnd = () => { el.scrollTop = el.scrollHeight }
    toEnd()
    // In a closed tab the list has no height yet; it gets one when the tab opens
    let shown = el.clientHeight > 0
    const resize = new ResizeObserver(() => {
      const now = el.clientHeight > 0
      if (now && !shown) toEnd()
      shown = now
    })
    resize.observe(el)
    return () => resize.disconnect()
  }, [count])
  return <ol ref={ref} {...props}>{children}</ol>
}
