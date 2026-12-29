import Link from "next/link";
import { Avatar } from "@/components/commen";
import { CheckCircle2, AlertCircle, Users } from "lucide-react";
import {
  getPendingProfessionals,
  checkProfessionalApprovePermission,
} from "@/app/actions/professionals";
import { ProfessionalActions } from "./professional-actions";

export default async function ProfessionalsPage() {
  const professionalsResult = await getPendingProfessionals();
  const permissionResult = await checkProfessionalApprovePermission();

  const professionals = professionalsResult.ok ? professionalsResult.professionals : [];
  const hasApprovePermission = permissionResult.ok ? permissionResult.hasPermission : false;
  const error = professionalsResult.ok ? "" : professionalsResult.message;

  return (
    <div suppressHydrationWarning>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-[#55B7DC]">Network management</p>
          <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">Professionals</h2>
          <p className="mt-3 max-w-2xl text-[#64748B]">
            Review and approve professional profiles to expand the HunarLink
            network.
          </p>
        </div>
        <Link
          href="/admin/professionals/all"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white transition hover:bg-[#4A9FC2]"
        >
          <Users className="size-5" />
          View All Professionals
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl bg-[#DC5555]/10 border border-[#DC5555]/20 p-4 text-sm font-semibold text-[#DC5555]">
          <AlertCircle className="mr-2 inline" />
          {error}
        </div>
      )}

      <div className="mt-8">
        {professionals.length === 0 ? (
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-8 text-center">
            <CheckCircle2 className="mx-auto size-12 text-[#55B7DC]" />
            <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">All caught up</h3>
            <p className="mt-2 text-sm text-[#64748B]">No pending professional applications.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {professionals.map(({ profile, user }) => (
              <div
                key={profile.id}
                className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
                    <Avatar
                      name={user.name}
                      image={user.image}
                      size="lg"
                      className="shrink-0"
                    />
                    <div>
                      <h3 className="font-semibold text-[#172B4D]">{user.name}</h3>
                      <p className="text-sm text-[#64748B]">{user.email}</p>
                      {user.phone && (
                        <p className="text-sm text-[#64748B]">{user.phone}</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[#E8F4F8] px-3 py-1 text-xs font-semibold text-[#0EA5C6]">
                          {profile.profession}
                        </span>
                        <span className="rounded-full bg-[#FFF4E5] px-3 py-1 text-xs font-semibold text-[#E5A23B]">
                          {profile.verificationStatus}
                        </span>
                        <span className="rounded-full bg-[#F5F9FC] px-3 py-1 text-xs font-semibold text-[#64748B]">
                          {profile.experienceYears} years experience
                        </span>
                      </div>
                      {profile.bio && (
                        <p className="mt-3 text-sm text-[#64748B]">{profile.bio}</p>
                      )}
                      {profile.hourlyRate && (
                        <p className="mt-2 text-sm text-[#64748B]">
                          Hourly rate: {profile.hourlyRate} PKR
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[#64748B]">
                        Applied: {new Date(profile.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {hasApprovePermission && (
                    <ProfessionalActions profileId={profile.id} />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
