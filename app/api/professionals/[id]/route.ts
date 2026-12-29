import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workerProfile, user, review, workerService, serviceCategory, workerServiceArea, area, cityTown, district } from "@/lib/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate ID exists and is not empty
    if (!id || typeof id !== 'string') {
      console.error("Invalid or missing ID parameter:", id);
      return NextResponse.json(
        { message: "Invalid professional ID" },
        { status: 400 }
      );
    }

    // Validate ID is a valid UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      console.error("Invalid UUID format:", id);
      return NextResponse.json(
        { message: "Invalid professional ID format" },
        { status: 400 }
      );
    }

    console.log("=== DEBUG: Fetching professional with ID:", id);

    // First, check if the ID exists in workerProfile without any filters
    const profileExists = await db
      .select({
        id: workerProfile.id,
        userId: user.id,
        name: user.name,
        verificationStatus: workerProfile.verificationStatus,
        userStatus: user.status
      })
      .from(workerProfile)
      .innerJoin(user, eq(workerProfile.userId, user.id))
      .where(eq(workerProfile.id, id))
      .limit(1);

    console.log("Profile exists check:", profileExists.length > 0 ? "YES" : "NO");
    if (profileExists.length > 0) {
      console.log("Profile data:", JSON.stringify(profileExists[0], null, 2));
    }

    // Fetch professional with user data and average rating
    // Try with VERIFIED filter first
    const professionalData = await db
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
        createdAt: workerProfile.createdAt,
        avgRating: sql<number>`COALESCE(AVG(${review.rating}), 0)`,
        reviewCount: sql<number>`COUNT(${review.id})`,
      })
      .from(workerProfile)
      .innerJoin(user, eq(workerProfile.userId, user.id))
      .leftJoin(review, eq(workerProfile.userId, review.workerId))
      .where(
        and(
          eq(workerProfile.id, id),
          eq(workerProfile.verificationStatus, "VERIFIED"),
          eq(user.status, "ACTIVE")
        )
      )
      .groupBy(workerProfile.id, user.id)
      .limit(1);

    console.log("Professional data found with VERIFIED filter:", professionalData.length);

    if (!professionalData.length) {
      console.log("Professional not found for ID:", id);
      console.log("Profile exists but may not meet VERIFIED/ACTIVE criteria");
      return NextResponse.json(
        { message: "Professional not found or not yet verified" },
        { status: 404 }
      );
    }

    const professional = professionalData[0];

    // Fetch services offered
    const services = await db
      .select({
        id: workerService.id,
        serviceCategoryId: workerService.serviceCategoryId,
        serviceName: serviceCategory.name,
        serviceSlug: serviceCategory.slug,
        description: workerService.description,
        startingPrice: workerService.startingPrice,
      })
      .from(workerService)
      .innerJoin(serviceCategory, eq(workerService.serviceCategoryId, serviceCategory.id))
      .where(eq(workerService.workerId, id));

    // Fetch service areas
    const serviceAreas = await db
      .select({
        areaId: area.id,
        areaName: area.name,
        cityTownName: cityTown.name,
        districtName: district.name,
      })
      .from(workerServiceArea)
      .innerJoin(area, eq(workerServiceArea.areaId, area.id))
      .innerJoin(cityTown, eq(area.cityTownId, cityTown.id))
      .innerJoin(district, eq(cityTown.districtId, district.id))
      .where(eq(workerServiceArea.workerId, id));

    // Fetch reviews
    const reviews = await db
      .select({
        id: review.id,
        rating: review.rating,
        qualityRating: review.qualityRating,
        professionalismRating: review.professionalismRating,
        punctualityRating: review.punctualityRating,
        communicationRating: review.communicationRating,
        comment: review.comment,
        createdAt: review.createdAt,
        customerName: user.name,
        customerImage: user.image,
      })
      .from(review)
      .innerJoin(user, eq(review.customerId, user.id))
      .where(eq(review.workerId, professional.userId))
      .orderBy(desc(review.createdAt));

    return NextResponse.json({
      professional: {
        ...professional,
        services,
        serviceAreas,
        reviews,
      },
    });
  } catch (error) {
    console.error("Error fetching professional:", error);
    return NextResponse.json(
      { message: "Failed to fetch professional" },
      { status: 500 }
    );
  }
}
