import { NextRequest, NextResponse } from "next/server";
import { updateAssignmentStatus } from "@/app/actions/service-assignments";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    await updateAssignmentStatus(formData);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update assignment status" },
      { status: 400 }
    );
  }
}
