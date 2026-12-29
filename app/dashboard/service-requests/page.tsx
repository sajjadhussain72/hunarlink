"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Clock, CheckCircle, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import { CustomerDashboardLayout } from "@/components/customer-dashboard";

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  urgency: string;
  address: string;
  preferredDate: string | null;
  preferredTime: string | null;
  status: string;
  createdAt: string;
  categoryName: string;
  categorySlug: string;
}

const statusConfig = {
  REQUESTED: { icon: Clock, color: "text-[#E5A23B]", bg: "bg-[#FEF3C7]", label: "Requested" },
  UNDER_REVIEW: { icon: AlertCircle, color: "text-[#55B7DC]", bg: "bg-[#E8F4F8]", label: "Under Review" },
  ASSIGNING: { icon: Clock, color: "text-[#55B7DC]", bg: "bg-[#E8F4F8]", label: "Assigning" },
  ASSIGNED: { icon: CheckCircle, color: "text-[#16A36A]", bg: "bg-[#DCFCE7]", label: "Assigned" },
  CONFIRMED: { icon: CheckCircle, color: "text-[#16A36A]", bg: "bg-[#DCFCE7]", label: "Confirmed" },
  SERVICE_STARTED: { icon: Clock, color: "text-[#55B7DC]", bg: "bg-[#E8F4F8]", label: "In Progress" },
  SERVICE_COMPLETED: { icon: CheckCircle, color: "text-[#16A36A]", bg: "bg-[#DCFCE7]", label: "Completed" },
  CLOSED: { icon: CheckCircle, color: "text-[#64748B]", bg: "bg-[#F1F5F9]", label: "Closed" },
  CANCELLED: { icon: XCircle, color: "text-[#DC5555]", bg: "bg-[#FEF2F2]", label: "Cancelled" },
};

export default function CustomerServiceRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const { data: session } = await authClient.getSession();
        if (!session?.user) {
          window.location.href = "/sign-in?next=/dashboard/service-requests";
          return;
        }

        const response = await fetch("/api/service-requests");
        const data = await response.json();
        setRequests(data.requests || []);
      } catch (err: any) {
        setError(err.message || "Failed to fetch requests");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center">
        <div className="text-[#64748B]">Loading your service requests...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center">
        <div className="text-[#DC5555]">{error}</div>
      </div>
    );
  }

  return (
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-5xl px-4 sm:px-0">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172B4D]">My Service Requests</h1>
          <p className="mt-2 text-sm sm:text-base text-[#64748B]">
            Track and manage your service requests
          </p>
        </div>

        <Link
          href="/book-service"
          className="inline-flex items-center gap-2 rounded-lg bg-[#55B7DC] px-4 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold text-white hover:bg-[#4A9FC2] mb-6"
        >
          <ArrowRight className="size-3 sm:size-4" />
          New Service Request
        </Link>

        {requests.length === 0 ? (
          <div className="mt-6 sm:mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-8 sm:p-12 text-center">
            <div className="mx-auto mb-3 sm:mb-4 flex size-12 sm:size-16 items-center justify-center rounded-full bg-[#F5F9FC]">
              <Clock className="size-6 sm:size-8 text-[#64748B]" />
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-[#172B4D] mb-2">No service requests yet</h3>
            <p className="text-xs sm:text-sm text-[#64748B] mb-4 sm:mb-6">
              You haven't submitted any service requests. Get started by booking a service.
            </p>
            <Link
              href="/book-service"
              className="inline-flex items-center gap-2 rounded-lg bg-[#55B7DC] px-4 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold text-white hover:bg-[#4A9FC2]"
            >
              Book a Service
            </Link>
          </div>
        ) : (
          <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
            {requests.map((request) => {
              const config = statusConfig[request.status as keyof typeof statusConfig] || statusConfig.REQUESTED;
              const StatusIcon = config.icon;

              return (
                <div
                  key={request.id}
                  className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-3 sm:gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 sm:px-3 py-1 text-xs font-semibold ${config.bg} ${config.color}`}>
                        <StatusIcon className="size-3 sm:size-3.5" />
                        {config.label}
                      </span>
                      {request.urgency === "URGENT" && (
                        <span className="inline-flex items-center gap-1.5 rounded-full px-2 sm:px-3 py-1 text-xs font-semibold bg-[#FEF2F2] text-[#DC5555]">
                          <AlertCircle className="size-3 sm:size-3.5" />
                          Urgent
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-semibold text-[#172B4D]">
                      {request.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B]">
                      {request.categoryName}
                    </p>

                    <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-[#64748B]">
                      <p className="truncate">
                        <span className="font-medium text-[#172B4D]">Address:</span> {request.address}
                      </p>
                      {request.preferredDate && (
                        <p>
                          <span className="font-medium text-[#172B4D]">Preferred Date:</span>{" "}
                          {new Date(request.preferredDate).toLocaleDateString()}
                        </p>
                      )}
                      {request.preferredTime && (
                        <p>
                          <span className="font-medium text-[#172B4D]">Preferred Time:</span>{" "}
                          {request.preferredTime}
                        </p>
                      )}
                      <p>
                        <span className="font-medium text-[#172B4D]">Submitted:</span>{" "}
                        {new Date(request.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#DCE6EF]">
                      <Link
                        href={`/dashboard/service-requests/${request.id}`}
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#55B7DC] hover:underline"
                      >
                        View Details
                        <ArrowRight className="size-3 sm:size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </CustomerDashboardLayout>
  );
}
