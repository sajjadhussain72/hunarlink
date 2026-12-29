import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, User, Briefcase, Calendar, FileText } from "lucide-react";
import { getPendingProfileUpdates, approveProfileUpdate, rejectProfileUpdate, requestProfileChanges } from "@/app/actions/profile-updates";
import { revalidatePath } from "next/cache";

export default async function AdminProfileUpdateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getPendingProfileUpdates();
  const updates = result.ok ? result.updates : [];
  const update = updates?.find((u) => u.updateRequest.id === id);

  if (!update) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] px-5 py-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/admin/profile-updates"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
          >
            <ArrowLeft className="size-4" />
            Back to Profile Updates
          </Link>
          <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-12 text-center">
            <p className="text-[#64748B]">Profile update request not found.</p>
          </div>
        </div>
      </main>
    );
  }

  const previousData = JSON.parse(update.updateRequest.previousData || "{}");
  const newData = JSON.parse(update.updateRequest.newData || "{}");

  async function handleApprove(formData: FormData) {
    "use server";
    await approveProfileUpdate(id);
    revalidatePath("/admin/profile-updates");
    revalidatePath("/admin/profile-updates/[id]");
  }

  async function handleReject(formData: FormData) {
    "use server";
    const reason = formData.get("reason") as string;
    await rejectProfileUpdate(id, reason);
    revalidatePath("/admin/profile-updates");
    revalidatePath("/admin/profile-updates/[id]");
  }

  async function handleRequestChanges(formData: FormData) {
    "use server";
    const reason = formData.get("reason") as string;
    await requestProfileChanges(id, reason);
    revalidatePath("/admin/profile-updates");
    revalidatePath("/admin/profile-updates/[id]");
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-5 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin/profile-updates"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
        >
          <ArrowLeft className="size-4" />
          Back to Profile Updates
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Review Profile Update
          </h1>
          <p className="mt-2 text-[#64748B]">
            Review and approve or reject the proposed profile changes
          </p>
        </div>

        {/* Professional Info */}
        <div className="mt-6 rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#55B7DC] text-white">
              <User className="size-6" />
            </div>
            <div>
              <h3 className="font-semibold text-[#172B4D]">{update.user.name}</h3>
              <p className="text-sm text-[#64748B]">{update.user.email}</p>
            </div>
            <div className="ml-auto flex items-center gap-2 text-xs text-[#64748B]">
              <Calendar className="size-3" />
              Submitted {new Date(update.updateRequest.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Comparison */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {/* Previous Data */}
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <FileText className="size-5 text-[#64748B]" />
              <h2 className="text-lg font-semibold text-[#172B4D]">Current Profile</h2>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-[#64748B]">Profession</label>
                <p className="mt-1 text-[#172B4D]">{previousData.profession || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Bio</label>
                <p className="mt-1 text-[#172B4D]">{previousData.bio || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Years of Experience</label>
                <p className="mt-1 text-[#172B4D]">{previousData.experienceYears || 0} years</p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Hourly Rate</label>
                <p className="mt-1 text-[#172B4D]">{previousData.hourlyRate ? `PKR ${previousData.hourlyRate}` : "Not set"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Minimum Charge</label>
                <p className="mt-1 text-[#172B4D]">{previousData.minimumCharge ? `PKR ${previousData.minimumCharge}` : "Not set"}</p>
              </div>
            </div>
          </div>

          {/* New Data */}
          <div className="rounded-2xl border-2 border-[#55B7DC] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Briefcase className="size-5 text-[#55B7DC]" />
              <h2 className="text-lg font-semibold text-[#172B4D]">Proposed Changes</h2>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-[#64748B]">Profession</label>
                <p className={`mt-1 ${previousData.profession !== newData.profession ? "text-[#55B7DC] font-semibold" : "text-[#172B4D]"}`}>
                  {newData.profession || "N/A"}
                  {previousData.profession !== newData.profession && (
                    <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                  )}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Bio</label>
                <p className={`mt-1 ${previousData.bio !== newData.bio ? "text-[#55B7DC] font-semibold" : "text-[#172B4D]"}`}>
                  {newData.bio || "N/A"}
                  {previousData.bio !== newData.bio && (
                    <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                  )}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Years of Experience</label>
                <p className={`mt-1 ${previousData.experienceYears !== newData.experienceYears ? "text-[#55B7DC] font-semibold" : "text-[#172B4D]"}`}>
                  {newData.experienceYears || 0} years
                  {previousData.experienceYears !== newData.experienceYears && (
                    <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                  )}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Hourly Rate</label>
                <p className={`mt-1 ${previousData.hourlyRate !== newData.hourlyRate ? "text-[#55B7DC] font-semibold" : "text-[#172B4D]"}`}>
                  {newData.hourlyRate ? `PKR ${newData.hourlyRate}` : "Not set"}
                  {previousData.hourlyRate !== newData.hourlyRate && (
                    <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                  )}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-[#64748B]">Minimum Charge</label>
                <p className={`mt-1 ${previousData.minimumCharge !== newData.minimumCharge ? "text-[#55B7DC] font-semibold" : "text-[#172B4D]"}`}>
                  {newData.minimumCharge ? `PKR ${newData.minimumCharge}` : "Not set"}
                  {previousData.minimumCharge !== newData.minimumCharge && (
                    <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        {update.updateRequest.status === "PENDING_REVIEW" && (
          <div className="mt-6 rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#172B4D]">Review Decision</h2>
            
            <div className="mt-4 space-y-4">
              {/* Approve */}
              <form action={handleApprove}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2f765b] px-6 py-3 font-semibold text-white transition hover:bg-[#256b4f]"
                >
                  <CheckCircle2 className="size-5" />
                  Approve Changes
                </button>
              </form>

              {/* Reject */}
              <form action={handleReject} className="space-y-3">
                <label className="block text-sm font-medium text-[#172B4D]">
                  Rejection Reason (required)
                </label>
                <textarea
                  name="reason"
                  required
                  rows={3}
                  placeholder="Explain why these changes are being rejected..."
                  className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-[#DC2626] px-6 py-3 font-semibold text-[#DC2626] transition hover:bg-[#DC2626] hover:text-white"
                >
                  <XCircle className="size-5" />
                  Reject Changes
                </button>
              </form>

              {/* Request Changes */}
              <form action={handleRequestChanges} className="space-y-3 pt-4 border-t border-[#DCE6EF]">
                <label className="block text-sm font-medium text-[#172B4D]">
                  Request Additional Information (optional)
                </label>
                <textarea
                  name="reason"
                  rows={3}
                  placeholder="Request additional information or specific changes..."
                  className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-[#E5A23B] px-6 py-3 font-semibold text-[#E5A23B] transition hover:bg-[#E5A23B] hover:text-white"
                >
                  <AlertTriangle className="size-5" />
                  Request Changes
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Status Display for non-pending */}
        {update.updateRequest.status !== "PENDING_REVIEW" && (
          <div className="mt-6 rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              {update.updateRequest.status === "APPROVED" && (
                <CheckCircle2 className="size-5 text-[#2f765b]" />
              )}
              {update.updateRequest.status === "REJECTED" && (
                <XCircle className="size-5 text-[#DC2626]" />
              )}
              {update.updateRequest.status === "NEEDS_CHANGES" && (
                <AlertTriangle className="size-5 text-[#E5A23B]" />
              )}
              <h2 className="text-lg font-semibold text-[#172B4D]">
                Status: {update.updateRequest.status.replace(/_/g, " ")}
              </h2>
            </div>
            {update.updateRequest.rejectionReason && (
              <p className="mt-2 text-sm text-[#64748B]">
                <span className="font-medium">Reason:</span> {update.updateRequest.rejectionReason}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
