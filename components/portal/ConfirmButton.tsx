'use client'
import { useEffect, useState } from 'react'
import clsx from 'clsx'

/**
 * Submit button for deletes: the first tap asks, the second one does it. It
 * goes back to normal after a few seconds, so a stray tap on a phone can't
 * remove anything.
 */
export default function ConfirmButton({
  children,
  className,
  confirmLabel = 'Tap again to confirm',
  'aria-label': ariaLabel,
  title,
}: {
  children: React.ReactNode
  className?: string
  confirmLabel?: string
  'aria-label'?: string
  title?: string
}) {
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    if (!asking) return
    const t = setTimeout(() => setAsking(false), 4000)
    return () => clearTimeout(t)
  }, [asking])

  return (
    <button
      type="submit"
      title={title}
      aria-label={asking ? (ariaLabel ? `${ariaLabel}: ${confirmLabel}` : undefined) : ariaLabel}
      className={clsx(className, asking && '!w-auto whitespace-nowrap !bg-danger/15 !px-3 text-[0.8rem] font-semibold !text-danger')}
      onClick={(e) => {
        if (asking) return
        e.preventDefault()
        setAsking(true)
      }}
      onBlur={() => setAsking(false)}
    >
      {asking ? confirmLabel : children}
    </button>
  )
}
