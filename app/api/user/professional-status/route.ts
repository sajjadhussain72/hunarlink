import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { workerProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  
  if (!session?.user) {
    return NextResponse.json({ status: null });
  }

  const [workerProf] = await db
    .select({ verificationStatus: workerProfile.verificationStatus })
    .from(workerProfile)
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  return NextResponse.json({ 
    status: workerProf?.verificationStatus || null,
    role: session.user.role
  });
}
