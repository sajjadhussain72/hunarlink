"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  MapPin,
  X,
} from "lucide-react";
import ProfessionalSidebar from "../components/ProfessionalSidebar";
import { usePathname } from "next/navigation";

interface AssignmentsContentProps {
  user: any;
  assignments: any[];
  workerProf: any;
  isVerified: boolean;
}

export default function AssignmentsContent({
  user,
  assignments,
  workerProf,
  isVerified,
}: AssignmentsContentProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ASSIGNED":
        return "bg-[#eaf5f0] text-[#2f765b]";
      case "ACCEPTED":
        return "bg-[#e8f4fd] text-[#2563eb]";
      case "IN_PROGRESS":
        return "bg-[#fff5df] text-[#9a6410]";
      case "COMPLETED":
        return "bg-[#eaf5f0] text-[#2f765b]";
      case "REJECTED":
        return "bg-[#fee2e2] text-[#dc2626]";
      case "CANCELLED":
        return "bg-[#f5f5f5] text-[#60757b]";
      default:
        return "bg-[#f5f5f5] text-[#60757b]";
    }
  };

  const getActionButtons = (status: string, assignmentId: string) => {
    switch (status) {
      case "ASSIGNED":
        return (
          <div className="flex gap-2">
            <form action={`/api/professional/assignment/${assignmentId}/accept`} method="POST">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#2f765b] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#256b4f]"
              >
                <CheckCircle2 className="size-4" />
                Accept
              </button>
            </form>
            <button
              onClick={() => {
                const reason = prompt("Please provide a reason for rejecting this assignment:");
                if (reason) {
                  const formData = new FormData();
                  formData.append("assignmentId", assignmentId);
                  formData.append("status", "REJECTED");
                  formData.append("rejectionReason", reason);
                  fetch("/api/professional/assignment/status", {
                    method: "POST",
                    body: formData,
                  }).then(() => window.location.reload());
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#dc2626] px-4 py-2 text-sm font-bold text-[#dc2626] transition hover:bg-[#fee2e2]"
            >
              <X className="size-4" />
              Reject
            </button>
          </div>
        );
      case "ACCEPTED":
        return (
          <Link
            href={`/professional/assignment/${assignmentId}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#2f765b] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#256b4f]"
          >
            Start Work
          </Link>
        );
      case "IN_PROGRESS":
        return (
          <Link
            href={`/professional/assignment/${assignmentId}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#2f765b] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#256b4f]"
          >
            Mark Complete
          </Link>
        );
      case "COMPLETED":
        return (
          <span className="rounded-full bg-[#eaf5f0] px-4 py-2 text-sm font-bold text-[#2f765b]">Completed</span>
        );
      case "REJECTED":
        return (
          <span className="rounded-full bg-[#fee2e2] px-4 py-2 text-sm font-bold text-[#dc2626]">Rejected</span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]" suppressHydrationWarning>
      {/* Sidebar */}
      <ProfessionalSidebar
        user={user}
        workerProf={workerProf}
        isVerified={isVerified}
        currentPath={pathname}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Content */}
      <main className={`flex-1 p-8 transition-all duration-300 ${sidebarOpen ? "ml-72" : "ml-0"}`}>
        <div className="max-w-6xl text-left">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#153443]">Assignments</h1>
            <p className="mt-2 text-[#64748B]">View and manage your work assignments</p>
          </div>

          {/* Assigned Work */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[#153443]">Assigned Work</h2>
            {assignments.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
                No assignments yet. Check back after staff review.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {assignments.map(({ assignment, request }) => (
                  <div
                    key={assignment.id}
                    className="rounded-2xl border border-[#DCE6EF] bg-[#F8FAFC] p-6 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {assignment.status === "ASSIGNED" && (
                            <span className="rounded-full bg-[#f5b841] px-2 py-0.5 text-xs font-bold text-[#153443]">
                              NEW
                            </span>
                          )}
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(assignment.status)}`}>
                            {assignment.status.replaceAll('_', ' ')}
                          </span>
                        </div>
                        <h3 className="mt-3 font-bold text-[#153443]">
                          {request.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#64748B]">
                          {request.description}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-full bg-[#F8FAFC] px-3 py-1 text-xs font-bold text-[#64748B]">
                            {request.urgency}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-4 text-sm text-[#64748B]">
                          <div className="flex items-center gap-2">
                            <MapPin className="size-4 text-[#55B7DC]" />
                            <span>{request.address}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {getActionButtons(assignment.status, assignment.id)}
                        <span className="text-xs text-[#64748B]">
                          Assigned {new Date(assignment.assignedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
