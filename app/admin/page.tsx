import type { Metadata } from 'next'
import AdminDashboard from '@/components/AdminDashboard'
import { requireAdmin } from '@/lib/portal/session'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  // The Stripe tools need the portal admin sign-in too, including its two-step code
  await requireAdmin()
  return <AdminDashboard />
}
