import { NextRequest, NextResponse } from "next/server";
import { updateAssignmentStatus } from "@/app/actions/service-assignments";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const formData = new FormData();
    formData.append("assignmentId", id);
    formData.append("status", "ACCEPTED");
    
    await updateAssignmentStatus(formData);
    
    return NextResponse.redirect(new URL("/professional/dashboard", request.url));
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to accept assignment" },
      { status: 400 }
    );
  }
}
