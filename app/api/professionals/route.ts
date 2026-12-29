import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workerProfile, user, review, workerService, serviceCategory } from "@/lib/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "100");
    const featured = searchParams.get("featured") === "true";
    const categorySlug = searchParams.get("category");

    // Fetch all verified professionals with their service categories
    const professionals = await db
      .select({
        id: workerProfile.id,
        userId: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        phone: user.phone,
        profession: workerProfile.profession,
        bio: workerProfile.bio,
        experienceYears: workerProfile.experienceYears,
        hourlyRate: workerProfile.hourlyRate,
        minimumCharge: workerProfile.minimumCharge,
        availabilityStatus: workerProfile.availabilityStatus,
        verificationStatus: workerProfile.verificationStatus,
        verifiedAt: workerProfile.verifiedAt,
        avgRating: sql<number>`COALESCE(AVG(${review.rating}), 0)`,
        reviewCount: sql<number>`COUNT(${review.id})`,
        serviceCategorySlug: serviceCategory.slug,
        serviceCategoryId: serviceCategory.id,
      })
      .from(workerProfile)
      .innerJoin(user, eq(workerProfile.userId, user.id))
      .leftJoin(review, eq(workerProfile.userId, review.workerId))
      .leftJoin(workerService, eq(workerProfile.id, workerService.workerId))
      .leftJoin(serviceCategory, eq(workerService.serviceCategoryId, serviceCategory.id))
      .where(
        and(
          eq(workerProfile.verificationStatus, "VERIFIED"),
          eq(user.status, "ACTIVE")
        )
      )
      .groupBy(workerProfile.id, user.id, serviceCategory.slug, serviceCategory.id)
      .orderBy(desc(workerProfile.verifiedAt))
      .limit(limit);

    return NextResponse.json({ professionals });
  } catch (error) {
    console.error("Error fetching professionals:", error);
    return NextResponse.json(
      { message: "Failed to fetch professionals" },
      { status: 500 }
    );
  }
}
