import { requireProfessional } from "@/lib/auth/staff";
import { db } from "@/lib/db";
import { workerProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ChatContent from "./ChatContent";

export default async function ProfessionalChatPage() {
  const user = await requireProfessional();

  // Get worker profile to check verification status
  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, user.id))
    .limit(1);

  const isVerified = workerProf?.verificationStatus === "VERIFIED";

  return (
    <ChatContent
      user={user}
      workerProf={workerProf}
      isVerified={isVerified}
    />
  );
}
