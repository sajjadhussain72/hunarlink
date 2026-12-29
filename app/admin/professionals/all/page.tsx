'use client'

import { useState, useEffect, useTransition, useMemo } from 'react'
import Link from 'next/link'
import { BriefcaseBusiness, Filter, Search, Calendar, MapPin, User, CheckCircle2, Clock, AlertCircle, RefreshCw } from 'lucide-react'
import { Avatar } from '@/components/commen/avatar'
import { Dropdown } from '@/components/commen/dropdown'
import { getAllAssignableProfessionals } from '@/app/actions/task-management'

interface Professional {
  user: {
    id: string
    name: string
    email: string
    phone: string | null
    image: string | null
    status: string
    createdAt?: string | Date
  }
  workerProfile: {
    id: string
    profession: string
    experienceYears: number
    verificationStatus: string
    availabilityStatus: string
  }
}

export default function AdminAllProfessionalsPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [, startTransition] = useTransition()

  const loadProfessionals = () => {
    startTransition(async () => {
      const result = await getAllAssignableProfessionals()
      if (result.ok) {
        setProfessionals(result.professionals)
      } else {
        setError(result.message)
      }
      setLoading(false)
    })
  }

  useEffect(() => {
    loadProfessionals()
  }, [])

  const filteredProfessionals = useMemo(() => {
    let filtered = professionals
    if (searchQuery) {
      filtered = filtered.filter((p) =>
        p.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.workerProfile.profession.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.user.email && p.user.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.user.phone && p.user.phone.includes(searchQuery))
      )
    }
    if (statusFilter) {
      filtered = filtered.filter((p) => p.workerProfile.availabilityStatus === statusFilter)
    }
    return filtered
  }, [searchQuery, statusFilter, professionals])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ONLINE':
        return 'bg-[#E8F4F8] text-[#0EA5C6]'
      case 'OFFLINE':
        return 'bg-[#F5F9FC] text-[#64748B]'
      default:
        return 'bg-[#F5F9FC] text-[#64748B]'
    }
  }

  return (
    <div suppressHydrationWarning>
      <div>
        <p className="text-sm font-semibold text-[#55B7DC]">Professional management</p>
        <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">All Professionals</h2>
        <p className="mt-3 max-w-2xl text-[#64748B]">
          View all verified professionals, their availability, and current assignments.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-xl bg-[#DC5555]/10 border border-[#DC5555]/20 p-4 text-sm font-semibold text-[#DC5555]">
          <AlertCircle className="mr-2 inline" />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-4 rounded-2xl border border-[#DCE6EF] bg-white p-4">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#DCE6EF] bg-[#F5F9FC] px-4 py-2">
          <Search className="size-4 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#64748B]/50"
          />
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#DCE6EF] bg-[#F5F9FC] px-4 py-2">
          <Filter className="size-4 text-[#64748B]" />
          <Dropdown
            options={["", "ONLINE", "OFFLINE", "BUSY"]}
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Status"
            className="bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {/* Professionals List */}
      {loading ? (
        <div className="mt-6 text-center text-sm text-[#64748B]">
          Loading professionals...
        </div>
      ) : filteredProfessionals.length === 0 ? (
        <div className="mt-6 text-center text-sm text-[#64748B]">
          {professionals.length === 0
            ? 'No verified professionals found.'
            : 'No professionals match your filters.'}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredProfessionals.map((professional) => (
            <article
              key={professional.workerProfile.id}
              className="rounded-2xl border border-[#DCE6EF] bg-white p-6"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-4">
                  <Avatar
                    name={professional.user.name}
                    image={professional.user.image}
                    size="lg"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-[#172B4D]">{professional.user.name}</h3>
                      {professional.workerProfile.verificationStatus === 'VERIFIED' && (
                        <div className="flex size-5 items-center justify-center rounded-full bg-[#55B7DC]">
                          <CheckCircle2 className="size-3 text-white" />
                        </div>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#64748B]">{professional.workerProfile.profession}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[#64748B]">
                      <div className="flex items-center gap-1">
                        <Clock className="size-4" />
                        <span>{professional.workerProfile.experienceYears} years experience</span>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(professional.workerProfile.availabilityStatus)}`}>
                        {professional.workerProfile.availabilityStatus}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Link
                    href={`/admin/tasks?professionalId=${professional.workerProfile.id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4A9FC2]"
                  >
                    <BriefcaseBusiness className="size-4" />
                    View Assignments
                  </Link>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 border-t border-[#DCE6EF] pt-4 text-sm text-[#64748B]">
                <div className="flex items-center gap-2">
                  <User className="size-4" />
                  <span>{professional.user.email}</span>
                </div>
                {professional.user.phone && (
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4" />
                    <span>{professional.user.phone}</span>
                  </div>
                )}
                {professional.user.createdAt && (
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4" />
                    <span>Joined {new Date(professional.user.createdAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
