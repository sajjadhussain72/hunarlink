import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminSupportChat } from "@/components/admin-support-chat";

export default function AdminConversationsPage() {
  return (
    <div className="mx-auto max-w-6xl" suppressHydrationWarning>
      <Link
        href="/admin/service-requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B]"
      >
        <ArrowLeft data-icon="inline-start" /> Back to service requests
      </Link>
      <div className="mt-8">
        <p className="text-sm font-semibold text-[#55B7DC]">Client inbox</p>
        <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">Conversations</h2>
        <p className="mt-3 max-w-2xl text-[#64748B]">
          View and respond to customer messages across all service requests.
        </p>
      </div>
      <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-6">
        <AdminSupportChat />
      </div>
    </div>
  );
}
