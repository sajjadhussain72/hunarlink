import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serviceRequest, serviceCategory, user } from "@/lib/db/schema";
import { authClient } from "@/lib/auth-client";
import { eq, desc } from "drizzle-orm";

// GET - Fetch service requests (for logged-in user or admin)
export async function GET(request: Request) {
  try {
    const { data: session } = await authClient.getSession();
    
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";

    let requests;
    
    if (isAdmin) {
      // Admin can see all requests
      const query = db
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
        .orderBy(desc(serviceRequest.createdAt));

      if (status) {
        requests = await query.where(eq(serviceRequest.status, status));
      } else {
        requests = await query;
      }
    } else {
      // Customers can only see their own requests
      const query = db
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
          categoryName: serviceCategory.name,
          categorySlug: serviceCategory.slug,
        })
        .from(serviceRequest)
        .leftJoin(serviceCategory, eq(serviceRequest.categoryId, serviceCategory.id))
        .where(eq(serviceRequest.customerId, session.user.id))
        .orderBy(desc(serviceRequest.createdAt));

      if (status) {
        requests = await query.where(eq(serviceRequest.status, status));
      } else {
        requests = await query;
      }
    }

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Error fetching service requests:", error);
    return NextResponse.json(
      { message: "Failed to fetch service requests" },
      { status: 500 }
    );
  }
}

// POST - Create a new service request
export async function POST(request: Request) {
  try {
    const { data: session } = await authClient.getSession();
    
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      categoryId,
      title,
      description,
      urgency = "NORMAL",
      address,
      preferredDate,
      preferredTime,
    } = body;

    // Validate required fields
    if (!categoryId || !title || !description || !address) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const newRequest = await db
      .insert(serviceRequest)
      .values({
        customerId: session.user.id,
        categoryId,
        title,
        description,
        urgency,
        address,
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        preferredTime,
        status: "REQUESTED",
      })
      .returning();

    return NextResponse.json({ request: newRequest[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating service request:", error);
    return NextResponse.json(
      { message: "Failed to create service request" },
      { status: 500 }
    );
  }
}
