'use client'
import { useEffect, useRef } from 'react'

/** Keeps a scrolling message list at its newest message, on load and when one arrives. */
export default function ScrollToEnd({ children, count, ...props }: React.ComponentProps<'ol'> & { count: number }) {
  const ref = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [count])
  return <ol ref={ref} {...props}>{children}</ol>
}
