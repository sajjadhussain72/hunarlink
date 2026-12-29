import Link from 'next/link'
import { desc, eq } from 'drizzle-orm'
import { ArrowLeft, CalendarDays, CircleAlert, Clock3, MapPin, Wrench, CheckCircle2, BriefcaseBusiness } from 'lucide-react'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { serviceCategory, user, workerProfile, serviceRequest, serviceAssignment } from '@/lib/db/schema'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Avatar } from '@/components/commen'

interface Assignment {
  assignment: {
    status: string
  }
  profession: string | null
  professionalName: string | null
  professionalImage: string | null
}

export default async function RequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in?next=/dashboard/requests')

  const requests = await db
    .select({
      id: serviceRequest.id,
      title: serviceRequest.title,
      address: serviceRequest.address,
      status: serviceRequest.status,
      urgency: serviceRequest.urgency,
      preferredDate: serviceRequest.preferredDate,
      preferredTime: serviceRequest.preferredTime,
      category: serviceCategory.name,
      createdAt: serviceRequest.createdAt,
    })
    .from(serviceRequest)
    .leftJoin(serviceCategory, eq(serviceRequest.categoryId, serviceCategory.id))
    .where(eq(serviceRequest.customerId, session.user.id))
    .orderBy(desc(serviceRequest.createdAt))

  // Get assignments for each request
  const requestsWithAssignments = await Promise.all(
    requests.map(async (request) => {
      const [assignment] = await db
        .select({
          assignment: {
            status: serviceAssignment.status,
          },
          profession: workerProfile.profession,
          professionalName: user.name,
          professionalImage: user.image,
        })
        .from(serviceAssignment)
        .innerJoin(workerProfile, eq(workerProfile.id, serviceAssignment.professionalId))
        .innerJoin(user, eq(user.id, workerProfile.userId))
        .where(eq(serviceAssignment.serviceRequestId, request.id))
        .limit(1) as unknown as Assignment[]

      return {
        ...request,
        assignment: assignment || null,
      }
    })
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return 'bg-[#E8F4F8] text-[#0EA5C6]'
      case 'UNDER_REVIEW':
        return 'bg-[#FFF4E5] text-[#E5A23B]'
      case 'ASSIGNED':
        return 'bg-[#E8F4F8] text-[#0EA5C6]'
      case 'CONFIRMED':
        return 'bg-[#E8F4F8] text-[#16A36A]'
      case 'SERVICE_STARTED':
        return 'bg-[#FFF4E5] text-[#E5A23B]'
      case 'SERVICE_COMPLETED':
        return 'bg-[#E8F4F8] text-[#16A36A]'
      case 'CUSTOMER_CONFIRMED':
        return 'bg-[#E8F4F8] text-[#16A36A]'
      case 'CLOSED':
        return 'bg-[#F5F9FC] text-[#64748B]'
      case 'CANCELLED':
        return 'bg-[#DC5555]/10 text-[#DC5555]'
      default:
        return 'bg-[#F5F9FC] text-[#64748B]'
    }
  }

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return 'N/A'
    try {
      const d = new Date(date)
      if (isNaN(d.getTime())) return 'N/A'
      return d.toLocaleDateString()
    } catch {
      return 'N/A'
    }
  }

  const formatStatus = (status: string | null | undefined) => {
    if (!status) return 'Unknown'
    return status.replaceAll('_', ' ')
  }

  return (
    <main className="min-h-screen bg-[#F5F9FC] px-5 py-10 text-[#172B4D]" suppressHydrationWarning>
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]">
          <ArrowLeft data-icon="inline-start" /> Dashboard
        </Link>
        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-[.16em] text-[#55B7DC]">Managed services</p>
          <h1 className="mt-2 text-4xl font-bold text-[#172B4D]">My service requests</h1>
          <p className="mt-3 text-[#64748B]">HunarLink keeps every request and status update in one place.</p>
        </div>

        {requestsWithAssignments.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#DCE6EF] bg-white p-12 text-center">
            <Wrench className="mx-auto text-[#55B7DC]" />
            <h2 className="mt-4 text-xl font-semibold text-[#172B4D]">No requests yet</h2>
            <p className="mt-2 text-[#64748B]">Book your first HunarLink service and our team will take it from there.</p>
            <Link href="/book-service" className="mt-6 inline-flex rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white hover:bg-[#4A9FC2]">
              Book a service
            </Link>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-4">
            {requestsWithAssignments.map((request) => (
              <article key={request.id} className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(request.status)}`}>
                        {formatStatus(request.status)}
                      </span>
                      {request.urgency !== 'NORMAL' && (
                        <span className="flex items-center gap-1 rounded-full bg-[#FFF4E5] px-3 py-1 text-xs font-semibold text-[#E5A23B]">
                          <CircleAlert /> {request.urgency}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-4 text-xl font-semibold text-[#172B4D]">{request.title}</h2>
                    <p className="mt-1 text-sm font-semibold text-[#55B7DC]">{request.category ?? 'HunarLink service'}</p>
                  </div>
                  <Link href={`/support?request=${request.id}`} className="text-sm font-semibold text-[#55B7DC] hover:text-[#0EA5C6]">
                    Contact HunarLink
                  </Link>
                </div>

                <div className="mt-5 flex flex-wrap gap-4 border-t border-[#DCE6EF] pt-4 text-sm text-[#64748B]">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4" />
                    <span>{request.address}</span>
                  </div>
                  {request.preferredDate && (
                    <div className="flex items-center gap-2">
                      <CalendarDays className="size-4" />
                      <span>
                        {formatDate(request.preferredDate)}
                        {request.preferredTime && ` at ${request.preferredTime}`}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock3 className="size-4" />
                    <span>Requested {formatDate(request.createdAt)}</span>
                  </div>
                </div>

                {request.assignment && (
                  <div className="mt-5 rounded-xl border border-[#E8F4F8] bg-[#F5F9FC] p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-5 text-[#16A36A]" />
                      <span className="font-semibold text-[#172B4D]">Professional Assigned</span>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <Avatar
                        name={request.assignment.professionalName}
                        image={request.assignment.professionalImage}
                        size="sm"
                      />
                      <div>
                        <p className="font-semibold text-[#172B4D]">{request.assignment.professionalName}</p>
                        <p className="text-xs text-[#64748B]">{request.assignment.profession}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-[#64748B]">
                      <BriefcaseBusiness className="size-3" />
                      <span>Assignment Status: {formatStatus(request.assignment.assignment.status)}</span>
                    </div>
                  </div>
                )}

                {!request.assignment && request.status === 'REQUESTED' && (
                  <div className="mt-5 rounded-xl border border-[#FFF4E5] bg-[#FFF9F0] p-4">
                    <div className="flex items-center gap-2">
                      <Clock3 className="size-5 text-[#E5A23B]" />
                      <span className="font-semibold text-[#172B4D]">Pending Assignment</span>
                    </div>
                    <p className="mt-2 text-sm text-[#64748B]">
                      HunarLink is reviewing your request and will assign a professional soon.
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
