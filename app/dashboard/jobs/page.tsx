import Link from 'next/link'
import { ArrowLeft, BriefcaseBusiness, MapPin, DollarSign, Calendar, Eye, Edit, X, CheckCircle2, Clock } from 'lucide-react'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getCustomerJobs } from '@/app/actions/job-requests'
import { CustomerDashboardLayout } from '@/components/customer-dashboard'

export default async function JobsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in?next=/dashboard/jobs')

  const result = await getCustomerJobs()
  const jobs = result.ok ? result.jobs : []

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
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-5xl px-4 sm:px-0">
        <div className="mb-6 sm:mb-8">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#55B7DC]">Job Board</p>
          <h1 className="mt-2 text-2xl sm:text-4xl font-bold text-[#172B4D]">My Job Posts</h1>
          <p className="mt-2 sm:mt-3 text-sm sm:text-base text-[#64748B]">Manage all your posted jobs and track proposals.</p>
        </div>

        {jobs.length === 0 ? (
          <div className="mt-6 sm:mt-8 rounded-2xl sm:rounded-3xl border border-dashed border-[#DCE6EF] bg-white p-8 sm:p-12 text-center">
            <BriefcaseBusiness className="mx-auto size-8 sm:size-12 text-[#55B7DC]" />
            <h2 className="mt-3 sm:mt-4 text-lg sm:text-xl font-semibold text-[#172B4D]">No jobs posted yet</h2>
            <p className="mt-1 sm:mt-2 text-sm sm:text-base text-[#64748B]">Post your first job to start receiving proposals from professionals.</p>
            <Link href="/post-job" className="mt-4 sm:mt-6 inline-flex rounded-xl bg-[#55B7DC] px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#4A9FC2]">
              Post a Job
            </Link>
          </div>
        ) : (
          <div className="mt-6 sm:mt-8 flex flex-col gap-3 sm:gap-4">
            {jobs.map((job: any) => (
              <article key={job.id} className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 sm:px-3 py-1 text-xs font-semibold ${getStatusColor(job.status)}`}>
                      {job.status.replaceAll('_', ' ')}
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-[#F5F9FC] px-2 sm:px-3 py-1 text-xs font-semibold text-[#64748B]">
                      {job.categoryName || 'General'}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-xl font-semibold text-[#172B4D]">{job.title}</h2>
                  <p className="line-clamp-2 text-xs sm:text-sm text-[#64748B]">{job.description}</p>
                  
                  <div className="flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm text-[#64748B]">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <MapPin className="size-3 sm:size-4" />
                      <span className="truncate">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <DollarSign className="size-3 sm:size-4" />
                      <span>{formatBudget(job.budgetMin, job.budgetMax)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Calendar className="size-3 sm:size-4" />
                      <span>Posted {formatDate(job.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex justify-start sm:justify-end pt-2 border-t border-[#DCE6EF]">
                    <Link
                      href={`/dashboard/jobs/${job.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#55B7DC] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#55B7DC] hover:bg-[#55B7DC] hover:text-white"
                    >
                      <Eye className="size-3 sm:size-4" />
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </CustomerDashboardLayout>
  )
}
