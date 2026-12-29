'use client'

import { useEffect, useState, useTransition } from 'react'
import { UserCheck, Mail, RefreshCw } from 'lucide-react'
import { Dropdown } from '@/components/commen/dropdown'
import { getAdminRequests, updateRequestStatus, type AdminRequestRows } from '@/app/actions/admin-operations'
import { AssignProfessionalModal } from '@/components/assign-professional-modal'
import { getAssignmentHistory, getAssignmentByServiceRequestId } from '@/app/actions/service-assignments'

type Row = Extract<AdminRequestRows, { ok: true }>['rows'][number]
const statuses = ['REQUESTED','UNDER_REVIEW','ASSIGNING','ASSIGNED','CONFIRMED','PROFESSIONAL_ON_THE_WAY','SERVICE_STARTED','SERVICE_COMPLETED','CUSTOMER_CONFIRMED','CLOSED','CANCELLED','RESCHEDULED','DISPUTED','REQUIRES_FOLLOW_UP']

export function AdminRequestBoard() {
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  const [selectedRequest, setSelectedRequest] = useState<Row | null>(null)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showReassignModal, setShowReassignModal] = useState(false)
  const [showHistory, setShowHistory] = useState<string | null>(null)
  const [assignmentHistory, setAssignmentHistory] = useState<any[]>([])
  const [currentAssignmentId, setCurrentAssignmentId] = useState<string | null>(null)
  const [statusStates, setStatusStates] = useState<Record<string, string>>({})

  function load() {
    startTransition(async () => {
      const result = await getAdminRequests()
      if (result.ok) {
        setRows(result.rows)
        setError('')
      } else {
        setError(result.message)
      }
    })
  }

  useEffect(() => {
    load()
    const timer = window.setInterval(load, 5000)
    return () => window.clearInterval(timer)
  }, [])

  function change(requestId: string, status: string) {
    setStatusStates(prev => ({ ...prev, [requestId]: status }))
    startTransition(async () => {
      const result = await updateRequestStatus({ requestId, status })
      if (!result.ok) {
        setError(result.message)
      } else {
        load()
      }
    })
  }

  function handleAssignProfessional(row: Row) {
    setSelectedRequest(row)
    setShowAssignModal(true)
  }

  function handleReassignProfessional(row: Row) {
    setSelectedRequest(row)
    startTransition(async () => {
      const result = await getAssignmentByServiceRequestId(row.request.id)
      setCurrentAssignmentId(result.ok && result.assignment ? result.assignment.id : null)
      setShowReassignModal(true)
    })
  }

  function handleCloseModal() {
    setShowAssignModal(false)
    setShowReassignModal(false)
    setSelectedRequest(null)
    setCurrentAssignmentId(null)
  }

  function handleAssignmentSuccess() {
    load()
    handleCloseModal()
  }

  function handleViewHistory(requestId: string) {
    startTransition(async () => {
      const result = await getAssignmentHistory(requestId)
      if (result.ok) {
        setAssignmentHistory(result.history)
        setShowHistory(requestId)
      } else {
        setError(result.message)
      }
    })
  }

  return (
    <>
      <section className="mt-8 overflow-hidden rounded-2xl border border-[#DCE6EF] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#DCE6EF] p-5">
          <div>
            <h2 className="font-semibold text-[#172B4D]">Incoming service requests</h2>
            <p className="text-sm text-[#64748B]">Review every booking, contact the customer, and move it through delivery.</p>
          </div>
          <button onClick={load} disabled={pending} className="rounded-xl border border-[#DCE6EF] px-3 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F5F9FC] hover:text-[#55B7DC] transition-colors">
            Refresh
          </button>
        </div>
        <div className="divide-y divide-[#DCE6EF]">
          {rows.length === 0 && !error && (
            <p className="p-8 text-sm text-[#64748B]">No bookings received yet. Customer bookings will appear here automatically.</p>
          )}
          {rows.map(({ request, category, customerName, customerEmail }) => (
            <article key={request.id} className="p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E8F4F8] px-3 py-1 text-xs font-semibold text-[#0EA5C6]">
                      {category.name}
                    </span>
                    <span className="rounded-full bg-[#FFF4E5] px-3 py-1 text-xs font-semibold text-[#E5A23B]">
                      {request.urgency}
                    </span>
                    <span className="rounded-full bg-[#F5F9FC] px-3 py-1 text-xs font-semibold text-[#64748B]">
                      {request.status.replaceAll('_', ' ')}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[#172B4D]">{request.title}</h3>
                  <p className="mt-1 text-sm text-[#64748B]">{request.description}</p>
                  <p className="mt-3 text-sm text-[#172B4D]">
                    <strong>{customerName}</strong> · {customerEmail}
                  </p>
                  <p className="text-sm text-[#64748B]">
                    {request.address} · {request.preferredTime || 'Flexible time'}
                  </p>
                </div>
                <div className="flex min-w-[220px] flex-col gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#64748B]" htmlFor={`status-${request.id}`}>
                    Service status
                  </label>
                  <Dropdown
                    options={statuses.map(s => ({ label: s.replaceAll('_', ' '), value: s }))}
                    value={statusStates[request.id] || request.status}
                    onChange={(value) => change(request.id, value)}
                    disabled={pending}
                    className="rounded-xl border border-[#DCE6EF] bg-white px-3 py-2 text-sm font-semibold text-[#172B4D] focus:border-[#55B7DC] focus:ring-2 focus:ring-[#55B7DC]/20 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <a className="flex items-center gap-1 text-sm font-semibold text-[#55B7DC] hover:text-[#4A9FC2]" href={`mailto:${customerEmail}`}>
                      <Mail className="size-4" />
                      Email
                    </a>
                    {request.status === 'REQUESTED' || request.status === 'UNDER_REVIEW' ? (
                      <button
                        onClick={() => handleAssignProfessional({ request, category, customerName, customerEmail })}
                        className="flex items-center gap-1 rounded-lg bg-[#55B7DC] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#4A9FC2]"
                      >
                        <UserCheck className="size-4" />
                        Assign
                      </button>
                    ) : request.status === 'ASSIGNED' || request.status === 'CONFIRMED' || request.status === 'SERVICE_STARTED' ? (
                      <button
                        onClick={() => handleReassignProfessional({ request, category, customerName, customerEmail })}
                        className="flex items-center gap-1 rounded-lg border border-[#E5A23B] bg-[#FFF4E5] px-3 py-2 text-sm font-semibold text-[#E5A23B] transition hover:bg-[#FFE8B3]"
                      >
                        <RefreshCw className="size-4" />
                        Reassign
                      </button>
                    ) : null}
                    <button
                      onClick={() => handleViewHistory(request.id)}
                      className="text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
                    >
                      History
                    </button>
                  </div>
                </div>
              </div>
              {showHistory === request.id && (
                <div className="mt-4 rounded-xl border border-[#DCE6EF] bg-[#F5F9FC] p-4">
                  <h4 className="font-semibold text-sm text-[#172B4D]">Assignment History</h4>
                  {assignmentHistory.length === 0 ? (
                    <p className="mt-2 text-sm text-[#64748B]">No history available.</p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {assignmentHistory.map((h) => (
                        <div key={h.history.id} className="flex items-start gap-2 text-sm">
                          <span className="text-xs text-[#64748B]">
                            {new Date(h.history.createdAt).toLocaleString()}
                          </span>
                          <span className="text-[#64748B]">
                            {h.history.previousStatus ? `Changed from ${h.history.previousStatus} ` : ''}
                            to {h.history.newStatus}
                            {h.adminName && ` by ${h.adminName}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => setShowHistory(null)}
                    className="mt-3 text-xs font-semibold text-[#64748B] hover:text-[#55B7DC]"
                  >
                    Close
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
        {error && (
          <p className="border-t border-[#DC5555]/20 bg-[#DC5555]/10 p-4 text-sm text-[#DC5555]">{error}</p>
        )}
      </section>

      {selectedRequest && (
        <AssignProfessionalModal
          isOpen={showAssignModal || showReassignModal}
          onClose={handleCloseModal}
          serviceRequest={selectedRequest.request}
          categoryName={selectedRequest.category.name}
          customerName={selectedRequest.customerName}
          onSuccess={handleAssignmentSuccess}
          isReassign={showReassignModal}
          currentAssignmentId={currentAssignmentId || undefined}
        />
      )}
    </>
  )
}
