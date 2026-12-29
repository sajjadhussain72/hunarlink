import { db } from "../lib/db";
import { workerProfile, user } from "../lib/db/schema";
import { eq, and } from "drizzle-orm";

async function checkProfessionals() {
  console.log("=== Checking all worker profiles ===");
  
  const allProfiles = await db.select({
    id: workerProfile.id,
    userId: user.id,
    name: user.name,
    verificationStatus: workerProfile.verificationStatus,
    userStatus: user.status
  })
  .from(workerProfile)
  .innerJoin(user, eq(workerProfile.userId, user.id));
  
  console.log(`Total profiles: ${allProfiles.length}`);
  console.log(JSON.stringify(allProfiles, null, 2));
  
  console.log("\n=== Checking VERIFIED + ACTIVE profiles ===");
  
  const verifiedProfiles = await db.select({
    id: workerProfile.id,
    userId: user.id,
    name: user.name,
    verificationStatus: workerProfile.verificationStatus,
    userStatus: user.status
  })
  .from(workerProfile)
  .innerJoin(user, eq(workerProfile.userId, user.id))
  .where(and(
    eq(workerProfile.verificationStatus, 'VERIFIED'),
    eq(user.status, 'ACTIVE')
  ));
  
  console.log(`Verified + Active profiles: ${verifiedProfiles.length}`);
  console.log(JSON.stringify(verifiedProfiles, null, 2));
  
  console.log("\n=== Checking specific ID from list page ===");
  // If you have a specific ID that's failing, add it here
  // const testId = "your-id-here";
  // const specific = await db.select().from(workerProfile).where(eq(workerProfile.id, testId));
  // console.log("Specific profile:", specific);
}

checkProfessionals()
  .catch(console.error)
  .finally(() => process.exit(0));
