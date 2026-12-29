import Link from "next/link";
import { headers } from "next/headers";
import { XCircle, AlertTriangle, User, Briefcase, Calendar, LogOut, RefreshCw } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workerProfile, user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function ProfessionalRejectedPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
        <section className="w-full max-w-lg rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm text-center">
          <p className="text-sm text-[#64748B]">Please sign in to view your application status.</p>
          <Link href="/sign-in" className="mt-4 inline-block text-[#55B7DC] hover:underline">
            Sign in
          </Link>
        </section>
      </main>
    );
  }

  const [profile] = await db
    .select({
      profile: workerProfile,
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        image: user.image,
      },
    })
    .from(workerProfile)
    .innerJoin(user, eq(user.id, workerProfile.userId))
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  if (!profile || profile.profile.verificationStatus !== "REJECTED") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
        <section className="w-full max-w-lg rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm text-center">
          <p className="text-sm text-[#64748B]">No rejected application found.</p>
          <Link href="/dashboard" className="mt-4 inline-block text-[#55B7DC] hover:underline">
            Go to dashboard
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
      <section className="w-full max-w-2xl rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#FEE2E2]">
            <XCircle className="size-10 text-[#DC2626]" />
          </div>
          <form action="/api/auth/sign-out" method="POST">
            <button
              type="submit"
              className="flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#172B4D]"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </form>
        </div>

        <h1 className="mt-6 text-center text-2xl font-bold text-[#172B4D]">
          Application Not Approved
        </h1>

        <p className="mt-4 text-center text-sm text-[#64748B]">
          We regret to inform you that your professional application was not approved at this time.
        </p>

        {/* Application Details */}
        <div className="mt-8 rounded-xl border border-[#DCE6EF] bg-[#F5F9FC] p-6">
          <h2 className="font-semibold text-[#172B4D]">Your Application Details</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3">
              <User className="size-5 text-[#55B7DC] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#172B4D]">{profile.user.name}</p>
                <p className="text-sm text-[#64748B]">{profile.user.email}</p>
                {profile.user.phone && (
                  <p className="text-sm text-[#64748B]">{profile.user.phone}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Briefcase className="size-5 text-[#55B7DC] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#172B4D]">{profile.profile.profession}</p>
                <p className="text-sm text-[#64748B]">{profile.profile.experienceYears} years of experience</p>
                {profile.profile.bio && (
                  <p className="mt-1 text-sm text-[#64748B]">{profile.profile.bio}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="size-5 text-[#55B7DC] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#172B4D]">Submitted on</p>
                <p className="text-sm text-[#64748B]">
                  {new Date(profile.profile.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {profile.profile.rejectionReason && (
              <div className="flex items-start gap-3 rounded-lg bg-[#FEE2E2] p-4">
                <AlertTriangle className="size-5 text-[#DC2626] mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-[#172B4D]">Reason for rejection</p>
                  <p className="mt-1 text-sm text-[#64748B]">{profile.profile.rejectionReason}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-4 text-left">
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-5 text-[#E5A23B] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-[#172B4D]">What can you do?</h3>
              <p className="mt-1 text-sm text-[#64748B]">
                You may contact our support team to discuss your application or request clarification on the rejection reason.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <RefreshCw className="size-5 text-[#55B7DC] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-[#172B4D]">Resubmit your application</h3>
              <p className="mt-1 text-sm text-[#64748B]">
                If you believe there was an error or you have updated your credentials, you may submit a new application after addressing the feedback.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/professional-register"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#55B7DC] px-4 py-3 font-semibold text-white transition-colors hover:bg-[#4AA5C8]"
          >
            <RefreshCw className="size-4" />
            Submit New Application
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-[#DCE6EF] px-4 py-3 font-semibold text-[#172B4D] transition-colors hover:bg-[#F5F9FC]"
          >
            Back to homepage
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-[#64748B]">
          Questions? Contact us at{" "}
          <a href="mailto:support@hunarlink.com" className="text-[#55B7DC] hover:underline">
            support@hunarlink.com
          </a>
        </p>
      </section>
    </main>
  );
}
