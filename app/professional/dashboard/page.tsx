import { requireProfessional } from "@/lib/auth/staff";
import { getProfessionalAssignments } from "@/app/actions/service-assignments";
import { getProfileUpdateStatus } from "@/app/actions/profile-updates";
import { db } from "@/lib/db";
import { workerProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import DashboardContent from "./DashboardContent";

export default async function ProfessionalDashboard() {
  const user = await requireProfessional();
  const assignmentsResult = await getProfessionalAssignments();
  const assignments = assignmentsResult.ok ? assignmentsResult.assignments : [];

  // Get worker profile to check verification status
  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, user.id))
    .limit(1);

  const isVerified = workerProf?.verificationStatus === "VERIFIED";

  // Get profile update status
  const updateStatusResult = await getProfileUpdateStatus(user);
  const updateStatus = updateStatusResult.ok ? updateStatusResult.status : null;
  const updateRejectionReason = updateStatusResult.ok ? updateStatusResult.rejectionReason : null;

  const stats = {
    total: assignments.length,
    pending: assignments.filter((a) => a.assignment.status === "ASSIGNED").length,
    inProgress: assignments.filter((a) => a.assignment.status === "IN_PROGRESS").length,
    completed: assignments.filter((a) => a.assignment.status === "COMPLETED").length,
    earnings: assignments
      .filter((a) => a.assignment.status === "COMPLETED")
      .reduce((total, a) => total + (workerProf?.hourlyRate || 0), 0),
  };

  return (
    <DashboardContent
      user={user}
      stats={stats}
      workerProf={workerProf}
      isVerified={isVerified}
    />
  );
}
