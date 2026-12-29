import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workerProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
const professionalRole = "PROFESSIONAL";

export async function requireStaff() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || !staffRoles.includes(session.user.role ?? ""))
    throw new Error("Unauthorized");
  return session.user;
}

export async function requireProfessional() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user)
    redirect("/sign-in");

  // Check if user has PROFESSIONAL role (already approved)
  const hasRole = session.user.role === professionalRole;

  // If not PROFESSIONAL role, check for workerProfile
  if (!hasRole) {
    const [workerProf] = await db
      .select()
      .from(workerProfile)
      .where(eq(workerProfile.userId, session.user.id))
      .limit(1);

    if (!workerProf) {
      // No professional profile - redirect to customer dashboard or home
      redirect("/dashboard");
    }

    // Redirect based on verification status
    if (workerProf.verificationStatus === "PENDING") {
      redirect("/professional/pending");
    } else if (workerProf.verificationStatus === "REJECTED") {
      redirect("/professional/rejected");
    } else {
      // Other status - redirect to customer dashboard
      redirect("/dashboard");
    }
  }

  return session.user;
}
