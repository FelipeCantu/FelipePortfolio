import { notFound } from 'next/navigation'

/** Any other /portal address gets the portal's own "not found" page. */
export default function MissingPortalPage() {
  notFound()
}
