import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { CustomerDashboard } from '@/components/customer-dashboard'
import { ProfessionalPendingDashboard } from '@/components/professional-pending-dashboard'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { workerProfile } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in?next=/dashboard')

  const userRole = session.user.role as "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "STAFF" | "SUPER_ADMIN" | null

  // Check if user is a professional with pending approval
  if (session.user.role === 'PROFESSIONAL' || session.user.role === 'CUSTOMER') {
    const [profile] = await db
      .select()
      .from(workerProfile)
      .where(eq(workerProfile.userId, session.user.id))
      .limit(1)

    if (profile && profile.verificationStatus === 'PENDING') {
      return <ProfessionalPendingDashboard userRole={userRole} />
    }
  }

  return <CustomerDashboard userRole={userRole} />
}
