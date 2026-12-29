"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, MapPin, User, CheckCircle2, XCircle } from "lucide-react";
import { CustomerDashboardLayout } from "@/components/customer-dashboard";
import { authClient } from "@/lib/auth-client";

interface Appointment {
  id: string;
  title: string;
  professionalName: string;
  date: string;
  time: string;
  address: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "RESCHEDULED";
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data: session } = await authClient.getSession();
        if (!session?.user) return;

        // Fetch service requests that have been assigned
        const response = await fetch("/api/service-requests");
        const data = await response.json();
        
        // Filter for assigned requests and transform to appointments
        const assignedRequests = (data.requests || []).filter((req: any) => 
          req.status === "ASSIGNED" || req.status === "CONFIRMED" || req.status === "SERVICE_STARTED"
        );

        setAppointments(assignedRequests.map((req: any) => ({
          id: req.id,
          title: req.title,
          professionalName: "To be assigned",
          date: req.preferredDate || new Date().toISOString(),
          time: req.preferredTime || "Flexible",
          address: req.address,
          status: req.status === "ASSIGNED" ? "SCHEDULED" : req.status === "CONFIRMED" ? "SCHEDULED" : "IN_PROGRESS",
        })));
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SCHEDULED":
        return "bg-[#E8F4F8] text-[#0EA5C6]";
      case "COMPLETED":
        return "bg-[#DCFCE7] text-[#16A36A]";
      case "CANCELLED":
        return "bg-[#FEF2F2] text-[#DC5555]";
      case "RESCHEDULED":
        return "bg-[#FFF4E5] text-[#E5A23B]";
      case "IN_PROGRESS":
        return "bg-[#FFF4E5] text-[#E5A23B]";
      default:
        return "bg-[#F5F9FC] text-[#64748B]";
    }
  };

  if (loading) {
    return (
      <CustomerDashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-[#64748B]">Loading appointments...</div>
        </div>
      </CustomerDashboardLayout>
    );
  }

  return (
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#55B7DC]">
            Appointments
          </p>
          <h1 className="mt-2 text-4xl font-bold text-[#172B4D]">My Appointments</h1>
          <p className="mt-3 text-[#64748B]">
            View and manage your scheduled service appointments
          </p>
        </div>

        {appointments.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DCE6EF] bg-white p-12 text-center">
            <Calendar className="mx-auto size-16 text-[#55B7DC]" />
            <h2 className="mt-4 text-xl font-semibold text-[#172B4D]">
              No appointments yet
            </h2>
            <p className="mt-2 text-[#64748B]">
              When you book a service and it's confirmed, your appointments will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="rounded-2xl border border-[#DCE6EF] bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(appointment.status)}`}
                      >
                        {appointment.status.replace("_", " ")}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#172B4D] mb-1">
                      {appointment.title}
                    </h3>
                    <div className="mt-3 space-y-2 text-sm text-[#64748B]">
                      <div className="flex items-center gap-2">
                        <User className="size-4 text-[#55B7DC]" />
                        <span>{appointment.professionalName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 text-[#55B7DC]" />
                        <span>{new Date(appointment.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-[#55B7DC]" />
                        <span>{appointment.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-[#55B7DC]" />
                        <span>{appointment.address}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerDashboardLayout>
  );
}
