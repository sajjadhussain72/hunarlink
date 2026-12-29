import { db } from "../lib/db";
import { workerProfile, user } from "../lib/db/schema";
import { eq } from "drizzle-orm";

async function diagnoseProfessionals() {
  console.log("=== DIAGNOSING PROFESSIONAL DATA ===\n");
  
  // Check all profiles
  const allProfiles = await db.select({
    workerProfileId: workerProfile.id,
    userId: user.id,
    name: user.name,
    email: user.email,
    verificationStatus: workerProfile.verificationStatus,
    userStatus: user.status,
    userRole: user.role
  })
  .from(workerProfile)
  .innerJoin(user, eq(workerProfile.userId, user.id));
  
  console.log(`Total profiles in database: ${allProfiles.length}`);
  
  if (allProfiles.length === 0) {
    console.log("⚠️ NO PROFILES FOUND - Database is empty");
    return;
  }
  
  console.log("\n--- All Profiles ---");
  allProfiles.forEach((p, i) => {
    console.log(`${i + 1}. ID: ${p.workerProfileId}`);
    console.log(`   Name: ${p.name}`);
    console.log(`   Email: ${p.email}`);
    console.log(`   Verification Status: ${p.verificationStatus}`);
    console.log(`   User Status: ${p.userStatus}`);
    console.log(`   User Role: ${p.userRole}`);
    console.log(`   Would pass VERIFIED filter: ${p.verificationStatus === 'VERIFIED' ? '✅' : '❌'}`);
    console.log(`   Would pass ACTIVE filter: ${p.userStatus === 'ACTIVE' ? '✅' : '❌'}`);
    console.log(`   Would pass BOTH filters: ${p.verificationStatus === 'VERIFIED' && p.userStatus === 'ACTIVE' ? '✅' : '❌'}`);
    console.log('');
  });
  
  const verifiedActive = allProfiles.filter(p => 
    p.verificationStatus === 'VERIFIED' && p.userStatus === 'ACTIVE'
  );
  
  console.log(`--- Summary ---`);
  console.log(`Profiles that pass VERIFIED + ACTIVE filter: ${verifiedActive.length}`);
  
  if (verifiedActive.length === 0) {
    console.log("\n❌ NO PROFILES PASS THE FILTER - This is why /professionals/:id returns 404");
    console.log("\nTo fix this, you need to:");
    console.log("1. Approve professionals in admin panel (sets verificationStatus to 'VERIFIED')");
    console.log("2. Ensure user.status is 'ACTIVE'");
    console.log("   OR");
    console.log("3. Remove the VERIFIED/ACTIVE filter from the API route for testing");
  }
}

diagnoseProfessionals()
  .catch(console.error)
  .finally(() => process.exit(0));
