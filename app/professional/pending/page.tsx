import Link from "next/link";
import { headers } from "next/headers";
import { Clock, CheckCircle2, AlertCircle, User, Briefcase, Calendar, LogOut } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workerProfile, user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function ProfessionalPendingPage() {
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

  if (!profile || profile.profile.verificationStatus !== "PENDING") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
        <section className="w-full max-w-lg rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm text-center">
          <p className="text-sm text-[#64748B]">No pending application found.</p>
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
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#FFF4E5]">
            <Clock className="size-10 text-[#E5A23B]" />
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
          Application Pending Approval
        </h1>

        <p className="mt-4 text-center text-sm text-[#64748B]">
          Thank you for registering as a professional on HunarLink. Your
          application is currently under review by our team.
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
          </div>
        </div>

        <div className="mt-8 space-y-4 text-left">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="size-5 text-[#2f765b] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-[#172B4D]">What happens next?</h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Our team will review your profile and verify your credentials.
                This typically takes 1-3 business days.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-[#E5A23B] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-[#172B4D]">While you wait</h3>
              <p className="mt-1 text-sm text-[#64748B]">
                You can sign in to your account, but you won't have access to
                professional features until your application is approved.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="size-5 text-[#2f765b] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-[#172B4D]">After approval</h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Once approved, you'll be able to receive service requests, manage
                bookings, and build your profile on the platform.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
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
