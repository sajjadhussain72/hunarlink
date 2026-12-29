import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serviceCategory } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") === "true";

    const categories = await db
      .select()
      .from(serviceCategory)
      .where(activeOnly ? eq(serviceCategory.active, true) : undefined)
      .orderBy(serviceCategory.name);

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Error fetching service categories:", error);
    return NextResponse.json(
      { message: "Failed to fetch service categories" },
      { status: 500 }
    );
  }
}
