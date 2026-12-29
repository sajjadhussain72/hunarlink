import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Clock, User, Briefcase, Calendar } from "lucide-react";
import { getPendingProfileUpdates } from "@/app/actions/profile-updates";

export default async function AdminProfileUpdatesPage() {
  const result = await getPendingProfileUpdates();
  const updates = result.ok ? result.updates : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "bg-[#FFF4E5] text-[#E5A23B]";
      case "PENDING_REVIEW":
        return "bg-[#E8F4FD] text-[#2563EB]";
      case "APPROVED":
        return "bg-[#EAF5F0] text-[#2f765b]";
      case "REJECTED":
        return "bg-[#FEE2E2] text-[#DC2626]";
      case "NEEDS_CHANGES":
        return "bg-[#FFF4E5] text-[#E5A23B]";
      default:
        return "bg-[#F5F5F5] text-[#60757b]";
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
        >
          <ArrowLeft className="size-4" />
          Back to Admin Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Profile Update Requests
          </h1>
          <p className="mt-2 text-[#64748B]">
            Review and approve professional profile changes
          </p>
        </div>

        {!updates || updates.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-12 text-center">
            <Clock className="mx-auto size-16 text-[#64748B]" />
            <h3 className="mt-4 text-xl font-semibold text-[#172B4D]">
              No pending profile updates
            </h3>
            <p className="mt-2 text-[#64748B]">
              Profile update requests will appear here when professionals submit changes.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {updates.map(({ updateRequest, user }) => {
              const previousData = JSON.parse(updateRequest.previousData || "{}");
              const newData = JSON.parse(updateRequest.newData || "{}");

              return (
                <div
                  key={updateRequest.id}
                  className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-full bg-[#55B7DC] text-white">
                          <User className="size-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#172B4D]">{user.name}</h3>
                          <p className="text-sm text-[#64748B]">{user.email}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(updateRequest.status)}`}>
                          {updateRequest.status.replace(/_/g, " ")}
                        </span>
                      </div>

                      <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {/* Previous Data */}
                        <div className="rounded-xl border border-[#DCE6EF] bg-[#F5F9FC] p-4">
                          <h4 className="mb-3 text-sm font-semibold text-[#64748B]">
                            Current Profile
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium text-[#172B4D]">Profession:</span>{" "}
                              <span className="text-[#64748B]">{previousData.profession || "N/A"}</span>
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Bio:</span>{" "}
                              <span className="text-[#64748B]">{previousData.bio || "N/A"}</span>
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Experience:</span>{" "}
                              <span className="text-[#64748B]">{previousData.experienceYears || 0} years</span>
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Hourly Rate:</span>{" "}
                              <span className="text-[#64748B]">{previousData.hourlyRate ? `PKR ${previousData.hourlyRate}` : "Not set"}</span>
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Minimum Charge:</span>{" "}
                              <span className="text-[#64748B]">{previousData.minimumCharge ? `PKR ${previousData.minimumCharge}` : "Not set"}</span>
                            </div>
                          </div>
                        </div>

                        {/* New Data */}
                        <div className="rounded-xl border-2 border-[#55B7DC] bg-[#F0F9FF] p-4">
                          <h4 className="mb-3 text-sm font-semibold text-[#55B7DC]">
                            Proposed Changes
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium text-[#172B4D]">Profession:</span>{" "}
                              <span className="text-[#55B7DC]">{newData.profession || "N/A"}</span>
                              {previousData.profession !== newData.profession && (
                                <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                              )}
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Bio:</span>{" "}
                              <span className="text-[#55B7DC]">{newData.bio || "N/A"}</span>
                              {previousData.bio !== newData.bio && (
                                <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                              )}
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Experience:</span>{" "}
                              <span className="text-[#55B7DC]">{newData.experienceYears || 0} years</span>
                              {previousData.experienceYears !== newData.experienceYears && (
                                <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                              )}
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Hourly Rate:</span>{" "}
                              <span className="text-[#55B7DC]">{newData.hourlyRate ? `PKR ${newData.hourlyRate}` : "Not set"}</span>
                              {previousData.hourlyRate !== newData.hourlyRate && (
                                <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                              )}
                            </div>
                            <div>
                              <span className="font-medium text-[#172B4D]">Minimum Charge:</span>{" "}
                              <span className="text-[#55B7DC]">{newData.minimumCharge ? `PKR ${newData.minimumCharge}` : "Not set"}</span>
                              {previousData.minimumCharge !== newData.minimumCharge && (
                                <span className="ml-2 text-xs text-[#E5A23B]">(changed)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-xs text-[#64748B]">
                        <Calendar className="size-3" />
                        Submitted {new Date(updateRequest.createdAt).toLocaleDateString()} at{" "}
                        {new Date(updateRequest.createdAt).toLocaleTimeString()}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {updateRequest.status === "PENDING_REVIEW" && (
                        <>
                          <Link
                            href={`/admin/profile-updates/${updateRequest.id}`}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2f765b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#256b4f]"
                          >
                            <CheckCircle2 className="size-4" />
                            Review Details
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
