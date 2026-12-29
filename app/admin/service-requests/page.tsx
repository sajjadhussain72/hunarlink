import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminRequestBoard } from "@/components/admin-request-board";

export default function AdminServiceRequestsPage() {
  return (
    <div className="mx-auto max-w-5xl" suppressHydrationWarning>
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
      >
        <ArrowLeft data-icon="inline-start" /> Admin dashboard
      </Link>
      <div className="mt-8">
        <p className="text-sm font-semibold text-[#55B7DC]">Service operations</p>
        <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">Service requests</h2>
        <p className="mt-3 max-w-2xl text-[#64748B]">
          Review incoming service requests, assign professionals, and track
          delivery.
        </p>
      </div>
      <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-6">
        <AdminRequestBoard />
      </div>
    </div>
  );
}
