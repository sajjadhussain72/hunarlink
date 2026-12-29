import { requireProfessional } from "@/lib/auth/staff";
import { getProfessionalAssignments } from "@/app/actions/service-assignments";
import { db } from "@/lib/db";
import { workerProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import AssignmentsContent from "./AssignmentsContent";

export default async function ProfessionalAssignmentsPage() {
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

  return (
    <AssignmentsContent
      user={user}
      assignments={assignments}
      workerProf={workerProf}
      isVerified={isVerified}
    />
  );
}
