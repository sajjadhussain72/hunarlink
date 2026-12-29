import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serviceRequest, serviceCategory, user, workerProfile } from "@/lib/db/schema";
import { authClient } from "@/lib/auth-client";
import { eq, and } from "drizzle-orm";

// GET - Fetch a single service request by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { data: session } = await authClient.getSession();
    
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";
    
    const requestDetails = await db
      .select({
        id: serviceRequest.id,
        title: serviceRequest.title,
        description: serviceRequest.description,
        urgency: serviceRequest.urgency,
        address: serviceRequest.address,
        preferredDate: serviceRequest.preferredDate,
        preferredTime: serviceRequest.preferredTime,
        status: serviceRequest.status,
        createdAt: serviceRequest.createdAt,
        customerId: serviceRequest.customerId,
        categoryId: serviceRequest.categoryId,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: user.phone,
        categoryName: serviceCategory.name,
        categorySlug: serviceCategory.slug,
      })
      .from(serviceRequest)
      .leftJoin(serviceCategory, eq(serviceRequest.categoryId, serviceCategory.id))
      .leftJoin(user, eq(serviceRequest.customerId, user.id))
      .where(eq(serviceRequest.id, params.id))
      .limit(1);

    if (!requestDetails[0]) {
      return NextResponse.json({ message: "Request not found" }, { status: 404 });
    }

    // Check if user has access to this request
    if (!isAdmin && requestDetails[0].customerId !== session.user.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ request: requestDetails[0] });
  } catch (error) {
    console.error("Error fetching service request:", error);
    return NextResponse.json(
      { message: "Failed to fetch service request" },
      { status: 500 }
    );
  }
}

// PUT - Update service request status (admin only)
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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
    const { status } = body;

    if (!status) {
      return NextResponse.json(
        { message: "Status is required" },
        { status: 400 }
      );
    }

    const updatedRequest = await db
      .update(serviceRequest)
      .set({ status, updatedAt: new Date() })
      .where(eq(serviceRequest.id, params.id))
      .returning();

    if (!updatedRequest[0]) {
      return NextResponse.json({ message: "Request not found" }, { status: 404 });
    }

    return NextResponse.json({ request: updatedRequest[0] });
  } catch (error) {
    console.error("Error updating service request:", error);
    return NextResponse.json(
      { message: "Failed to update service request" },
      { status: 500 }
    );
  }
}
