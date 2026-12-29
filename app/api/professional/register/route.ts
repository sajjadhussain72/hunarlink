import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user, workerProfile } from "@/lib/db/schema";

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json(
        { error: "You must be authenticated to register as a professional" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { phone, profession, bio, experienceYears } = body as {
      phone?: string;
      profession: string;
      bio?: string;
      experienceYears: number;
    };

    if (!profession || typeof profession !== "string") {
      return NextResponse.json(
        { error: "Profession is required" },
        { status: 400 }
      );
    }

    // Check if user already has a professional profile
    const [existingProfile] = await db
      .select()
      .from(workerProfile)
      .where(eq(workerProfile.userId, session.user.id))
      .limit(1);

    if (existingProfile) {
      return NextResponse.json(
        { error: "You already have a professional profile" },
        { status: 400 }
      );
    }

    // Update user phone if provided
    if (phone) {
      await db
        .update(user)
        .set({ phone, updatedAt: new Date() })
        .where(eq(user.id, session.user.id));
    }

    // Create professional profile with PENDING status
    await db.insert(workerProfile).values({
      userId: session.user.id,
      profession,
      bio: bio || null,
      experienceYears: experienceYears || 0,
      verificationStatus: "PENDING",
      availabilityStatus: "OFFLINE",
    });

    return NextResponse.json({
      message: "Professional profile created successfully. Your application is pending approval.",
    });
  } catch (error) {
    console.error("Error creating professional profile:", error);
    return NextResponse.json(
      { error: "Failed to create professional profile" },
      { status: 500 }
    );
  }
}
