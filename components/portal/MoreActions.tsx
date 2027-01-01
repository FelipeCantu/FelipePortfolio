import { FiMoreHorizontal } from 'react-icons/fi'

/** Keeps the less-used buttons of a row (reorder, delete…) behind one quiet "…" */
export default function MoreActions({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="more-actions">
      <summary aria-label={`More for ${label}`} title="More">
        <FiMoreHorizontal aria-hidden="true" />
      </summary>
      <div className="flex flex-wrap items-center gap-1">{children}</div>
    </details>
  )
}
