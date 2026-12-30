import Link from "next/link";
import { Clock, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";

export function ProfessionalPendingDashboard({ userRole }: { userRole: "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "STAFF" | "SUPER_ADMIN" | null }) {
  return (
    <main className="min-h-screen bg-[#F5F9FC] px-5 py-10 text-[#172B4D] md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[.16em] text-[#55B7DC]">
              Professional dashboard
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-[-.04em] text-[#172B4D]">
              Application Pending Approval
            </h1>
            <p className="mt-3 max-w-xl text-[#64748B]">
              Your professional application is under review. You'll gain access to
              professional features once approved.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-8">
          <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#FFF4E5]">
              <Clock className="size-10 text-[#E5A23B]" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-[#172B4D]">
                Your application is being reviewed
              </h2>
              <p className="mt-2 text-sm text-[#64748B]">
                Our team is reviewing your professional profile. This typically
                takes 1-3 business days. We'll notify you once a decision has
                been made.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-[#2f765b] mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-[#172B4D]">Verification</h3>
                <p className="mt-1 text-sm text-[#64748B]">
                  We verify your credentials and experience before approval.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertCircle className="size-5 text-[#E5A23B] mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-[#172B4D]">Limited access</h3>
                <p className="mt-1 text-sm text-[#64748B]">
                  Professional features are locked until approval.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-[#2f765b] mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-[#172B4D]">Get notified</h3>
                <p className="mt-1 text-sm text-[#64748B]">
                  You'll receive an email when your status changes.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 md:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white hover:bg-[#4A9FC2]"
            >
              Browse services as a customer
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/support"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE6EF] px-5 py-3 font-semibold text-[#172B4D] hover:bg-[#F5F9FC]"
            >
              Contact support
            </Link>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-6">
          <h3 className="font-semibold text-[#172B4D]">What you can do while waiting</h3>
          <ul className="mt-4 space-y-3 text-sm text-[#64748B]">
            <li className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#55B7DC]" />
              Browse and book services as a customer
            </li>
            <li className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#55B7DC]" />
              Track your service requests
            </li>
            <li className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#55B7DC]" />
              Contact HunarLink support for assistance
            </li>
            <li className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#55B7DC]" />
              Update your profile information
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
