import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { user, workerProfile, serviceCategory, serviceRequest, serviceAssignment } from "@/lib/db/schema";
import { eq, count, and, gte, sql } from "drizzle-orm";
import { requireStaff } from "@/lib/auth/staff";

export async function GET(request: Request) {
  try {
    const staff = await requireStaff();
    if (!staff) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get total customers
    const [customerCount] = await db
      .select({ count: count() })
      .from(user)
      .where(eq(user.role, "CUSTOMER"));

    // Get total professionals (verified)
    const [professionalCount] = await db
      .select({ count: count() })
      .from(workerProfile)
      .where(eq(workerProfile.verificationStatus, "VERIFIED"));

    // Get pending professional applications
    const [pendingProfessionals] = await db
      .select({ count: count() })
      .from(workerProfile)
      .where(eq(workerProfile.verificationStatus, "PENDING"));

    // Get total service requests
    const [totalRequests] = await db
      .select({ count: count() })
      .from(serviceRequest);

    // Get pending service requests
    const [pendingRequests] = await db
      .select({ count: count() })
      .from(serviceRequest)
      .where(eq(serviceRequest.status, "PENDING"));

    // Get completed service requests
    const [completedRequests] = await db
      .select({ count: count() })
      .from(serviceAssignment)
      .where(eq(serviceAssignment.status, "COMPLETED"));

    // Get in-progress assignments
    const [inProgressRequests] = await db
      .select({ count: count() })
      .from(serviceAssignment)
      .where(eq(serviceAssignment.status, "IN_PROGRESS"));

    // Get today's service requests
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [todayRequests] = await db
      .select({ count: count() })
      .from(serviceRequest)
      .where(gte(serviceRequest.createdAt, today));

    // Get active service categories
    const [activeCategories] = await db
      .select({ count: count() })
      .from(serviceCategory)
      .where(eq(serviceCategory.active, true));

    const stats = {
      totalCustomers: Number(customerCount?.count || 0),
      totalProfessionals: Number(professionalCount?.count || 0),
      pendingProfessionals: Number(pendingProfessionals?.count || 0),
      totalRequests: Number(totalRequests?.count || 0),
      pendingRequests: Number(pendingRequests?.count || 0),
      completedRequests: Number(completedRequests?.count || 0),
      inProgressRequests: Number(inProgressRequests?.count || 0),
      todayRequests: Number(todayRequests?.count || 0),
      activeCategories: Number(activeCategories?.count || 0),
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { message: "Failed to fetch admin statistics" },
      { status: 500 }
    );
  }
}
