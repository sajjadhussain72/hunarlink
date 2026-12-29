import Link from 'next/link'
import { ArrowLeft, BriefcaseBusiness, MapPin, DollarSign, Calendar, Eye, Edit, X, CheckCircle2, Clock, MessageSquare } from 'lucide-react'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { jobRequest, serviceCategory, quote, user, workerProfile } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const { id } = await params

  // Get job details
  const [job] = await db
    .select({
      id: jobRequest.id,
      title: jobRequest.title,
      description: jobRequest.description,
      location: jobRequest.location,
      budgetMin: jobRequest.budgetMin,
      budgetMax: jobRequest.budgetMax,
      status: jobRequest.status,
      createdAt: jobRequest.createdAt,
      categoryName: serviceCategory.name,
      customerId: jobRequest.customerId,
    })
    .from(jobRequest)
    .leftJoin(serviceCategory, eq(jobRequest.categoryId, serviceCategory.id))
    .where(eq(jobRequest.id, id))
    .limit(1)

  if (!job) {
    return (
      <main className="min-h-screen bg-[#F5F9FC] px-5 py-10">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-2xl font-bold text-[#172B4D]">Job not found</h1>
          <Link href="/dashboard/jobs" className="mt-4 inline-flex text-[#55B7DC] hover:underline">
            Back to My Jobs
          </Link>
        </div>
      </main>
    )
  }

  // Check if user owns this job
  if (job.customerId !== session.user.id) {
    return (
      <main className="min-h-screen bg-[#F5F9FC] px-5 py-10">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-2xl font-bold text-[#172B4D]">Access Denied</h1>
          <p className="mt-2 text-[#64748B]">You don't have permission to view this job.</p>
          <Link href="/dashboard/jobs" className="mt-4 inline-flex text-[#55B7DC] hover:underline">
            Back to My Jobs
          </Link>
        </div>
      </main>
    )
  }

  // Get proposals for this job
  const proposals = await db
    .select({
      id: quote.id,
      price: quote.price,
      estimatedDuration: quote.estimatedDuration,
      message: quote.message,
      status: quote.status,
      createdAt: quote.createdAt,
      professionalName: user.name,
      professionalImage: user.image,
      profession: workerProfile.profession,
      professionalId: workerProfile.id,
    })
    .from(quote)
    .innerJoin(workerProfile, eq(workerProfile.id, quote.workerId))
    .innerJoin(user, eq(user.id, workerProfile.userId))
    .where(eq(quote.jobRequestId, id))
    .orderBy(quote.createdAt)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-[#E8F4F8] text-[#0EA5C6]'
      case 'ASSIGNED':
        return 'bg-[#E8F4F8] text-[#16A36A]'
      case 'IN_PROGRESS':
        return 'bg-[#FFF4E5] text-[#E5A23B]'
      case 'COMPLETED':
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

  const formatBudget = (min: number | null, max: number | null) => {
    if (min && max) return `Rs. ${min.toLocaleString()} - ${max.toLocaleString()}`
    if (min) return `Rs. ${min.toLocaleString()}+`
    if (max) return `Up to Rs. ${max.toLocaleString()}`
    return 'Negotiable'
  }

  return (
    <main className="min-h-screen bg-[#F5F9FC] px-5 py-10 text-[#172B4D]" suppressHydrationWarning>
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard/jobs" className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]">
          <ArrowLeft data-icon="inline-start" /> My Jobs
        </Link>
        
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Job Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(job.status)}`}>
                  {job.status.replaceAll('_', ' ')}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-[#F5F9FC] px-3 py-1 text-xs font-semibold text-[#64748B]">
                  {job.categoryName || 'General'}
                </span>
              </div>
              
              <h1 className="text-2xl font-bold text-[#172B4D]">{job.title}</h1>
              <p className="mt-4 text-[#64748B]">{job.description}</p>
              
              <div className="mt-6 flex flex-wrap gap-4 border-t border-[#DCE6EF] pt-4 text-sm text-[#64748B]">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="size-4" />
                  <span>{formatBudget(job.budgetMin, job.budgetMax)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="size-4" />
                  <span>Posted {formatDate(job.createdAt)}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                {job.status === 'OPEN' && (
                  <>
                    <button className="flex-1 rounded-xl border border-[#DCE6EF] px-4 py-2 font-semibold text-[#172B4D] hover:bg-[#F5F9FC]">
                      <Edit className="mr-2 inline size-4" />
                      Edit Job
                    </button>
                    <button className="flex-1 rounded-xl border border-[#DC5555] px-4 py-2 font-semibold text-[#DC5555] hover:bg-[#DC5555]/10">
                      <X className="mr-2 inline size-4" />
                      Close Job
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Proposals Section */}
            <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-[#172B4D] mb-4">
                Proposals ({proposals.length})
              </h2>
              
              {proposals.length === 0 ? (
                <div className="rounded-xl bg-[#F5F9FC] p-8 text-center">
                  <BriefcaseBusiness className="mx-auto text-[#64748B]" />
                  <p className="mt-2 text-[#64748B]">No proposals yet. Check back later!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {proposals.map((proposal: any) => (
                    <div key={proposal.id} className="rounded-xl border border-[#DCE6EF] bg-[#F8FAFC] p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <div className="flex size-12 items-center justify-center rounded-full bg-[#55B7DC] text-white font-semibold">
                              {proposal.professionalName?.[0] || 'P'}
                            </div>
                            <div>
                              <h3 className="font-semibold text-[#172B4D]">{proposal.professionalName}</h3>
                              <p className="text-sm text-[#64748B]">{proposal.profession}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <DollarSign className="size-4 text-[#55B7DC]" />
                              <span className="font-semibold text-[#172B4D]">Rs. {proposal.price?.toLocaleString()}</span>
                            </div>
                            {proposal.estimatedDuration && (
                              <div className="flex items-center gap-2">
                                <Clock className="size-4 text-[#55B7DC]" />
                                <span>{proposal.estimatedDuration}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <Calendar className="size-4 text-[#55B7DC]" />
                              <span>{formatDate(proposal.createdAt)}</span>
                            </div>
                          </div>
                          {proposal.message && (
                            <p className="mt-3 text-sm text-[#64748B]">{proposal.message}</p>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <Link
                            href={`/professionals/${proposal.professionalId}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#55B7DC] px-3 py-2 text-xs font-semibold text-[#55B7DC] hover:bg-[#55B7DC] hover:text-white"
                          >
                            <Eye className="size-3" />
                            View Profile
                          </Link>
                          {job.status === 'OPEN' && proposal.status === 'PENDING' && (
                            <button className="inline-flex items-center gap-2 rounded-lg bg-[#16A36A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#13885A]">
                              <CheckCircle2 className="size-3" />
                              Accept
                            </button>
                          )}
                          <button className="inline-flex items-center gap-2 rounded-lg border border-[#DCE6EF] px-3 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F5F9FC]">
                            <MessageSquare className="size-3" />
                            Message
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-[#172B4D] mb-4">Job Actions</h3>
              <div className="space-y-2">
                <Link
                  href="/post-job"
                  className="block w-full rounded-xl bg-[#55B7DC] px-4 py-3 text-center font-semibold text-white hover:bg-[#4AA5C8]"
                >
                  Post New Job
                </Link>
                <Link
                  href="/support"
                  className="block w-full rounded-xl border border-[#DCE6EF] px-4 py-3 text-center font-semibold text-[#172B4D] hover:bg-[#F5F9FC]"
                >
                  Contact Support
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-[#172B4D] mb-4">Job Status</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className={`size-3 rounded-full ${job.status === 'OPEN' ? 'bg-[#0EA5C6]' : 'bg-[#64748B]'}`} />
                  <span className={job.status === 'OPEN' ? 'font-semibold text-[#172B4D]' : 'text-[#64748B]'}>
                    Open for proposals
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`size-3 rounded-full ${['ASSIGNED', 'IN_PROGRESS'].includes(job.status) ? 'bg-[#16A36A]' : 'bg-[#64748B]'}`} />
                  <span className={['ASSIGNED', 'IN_PROGRESS'].includes(job.status) ? 'font-semibold text-[#172B4D]' : 'text-[#64748B]'}>
                    Professional assigned
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`size-3 rounded-full ${job.status === 'COMPLETED' ? 'bg-[#16A36A]' : 'bg-[#64748B]'}`} />
                  <span className={job.status === 'COMPLETED' ? 'font-semibold text-[#172B4D]' : 'text-[#64748B]'}>
                    Completed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
