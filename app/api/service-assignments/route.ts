import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serviceAssignment, serviceRequest, workerProfile, user } from "@/lib/db/schema";
import { authClient } from "@/lib/auth-client";
import { eq, and } from "drizzle-orm";

// POST - Assign a professional to a service request (admin only)
export async function POST(request: Request) {
  try {
    const { data: session } = await authClient.getSession();
    
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";
    
    if (!isAdmin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { serviceRequestId, professionalId } = body;

    if (!serviceRequestId || !professionalId) {
      return NextResponse.json(
        { message: "serviceRequestId and professionalId are required" },
        { status: 400 }
      );
    }

    // Check if the professional exists and is verified
    const professional = await db
      .select()
      .from(workerProfile)
      .where(eq(workerProfile.id, professionalId))
      .limit(1);

    if (!professional[0]) {
      return NextResponse.json(
        { message: "Professional not found" },
        { status: 404 }
      );
    }

    if (professional[0].verificationStatus !== "VERIFIED") {
      return NextResponse.json(
        { message: "Professional is not verified" },
        { status: 400 }
      );
    }

    // Check if the service request exists
    const serviceReq = await db
      .select()
      .from(serviceRequest)
      .where(eq(serviceRequest.id, serviceRequestId))
      .limit(1);

    if (!serviceReq[0]) {
      return NextResponse.json(
        { message: "Service request not found" },
        { status: 404 }
      );
    }

    // Create the assignment
    const assignment = await db
      .insert(serviceAssignment)
      .values({
        serviceRequestId,
        professionalId,
        assignedBy: session.user.id,
        status: "ASSIGNED",
      })
      .returning();

    // Update service request status
    await db
      .update(serviceRequest)
      .set({ status: "ASSIGNED", updatedAt: new Date() })
      .where(eq(serviceRequest.id, serviceRequestId));

    return NextResponse.json({ assignment: assignment[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating service assignment:", error);
    return NextResponse.json(
      { message: "Failed to create service assignment" },
      { status: 500 }
    );
  }
}

// GET - Fetch assignments (for admin or professional)
export async function GET(request: Request) {
  try {
    const { data: session } = await authClient.getSession();
    
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";
    const isProfessional = session.user.role === "PROFESSIONAL";

    let assignments;

    if (isAdmin) {
      // Admin can see all assignments
      assignments = await db
        .select({
          id: serviceAssignment.id,
          serviceRequestId: serviceAssignment.serviceRequestId,
          professionalId: serviceAssignment.professionalId,
          status: serviceAssignment.status,
          assignedAt: serviceAssignment.assignedAt,
          assignedBy: serviceAssignment.assignedBy,
          requestTitle: serviceRequest.title,
          requestStatus: serviceRequest.status,
          requestAddress: serviceRequest.address,
          professionalName: user.name,
          professionalEmail: user.email,
        })
        .from(serviceAssignment)
        .leftJoin(serviceRequest, eq(serviceAssignment.serviceRequestId, serviceRequest.id))
        .leftJoin(workerProfile, eq(serviceAssignment.professionalId, workerProfile.id))
        .leftJoin(user, eq(workerProfile.userId, user.id))
        .orderBy(serviceAssignment.assignedAt);
    } else if (isProfessional) {
      // Professionals can see their own assignments
      const profile = await db
        .select()
        .from(workerProfile)
        .where(eq(workerProfile.userId, session.user.id))
        .limit(1);

      if (!profile[0]) {
        return NextResponse.json({ assignments: [] });
      }

      assignments = await db
        .select({
          id: serviceAssignment.id,
          serviceRequestId: serviceAssignment.serviceRequestId,
          professionalId: serviceAssignment.professionalId,
          status: serviceAssignment.status,
          assignedAt: serviceAssignment.assignedAt,
          requestTitle: serviceRequest.title,
          requestDescription: serviceRequest.description,
          requestStatus: serviceRequest.status,
          requestAddress: serviceRequest.address,
          preferredDate: serviceRequest.preferredDate,
          preferredTime: serviceRequest.preferredTime,
        })
        .from(serviceAssignment)
        .leftJoin(serviceRequest, eq(serviceAssignment.serviceRequestId, serviceRequest.id))
        .where(eq(serviceAssignment.professionalId, profile[0].id))
        .orderBy(serviceAssignment.assignedAt);
    } else {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ assignments });
  } catch (error) {
    console.error("Error fetching service assignments:", error);
    return NextResponse.json(
      { message: "Failed to fetch service assignments" },
      { status: 500 }
    );
  }
}
