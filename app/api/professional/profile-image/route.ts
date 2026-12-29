import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { user, workerProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Allow authenticated users who have a workerProfile (approved or pending)
  // This enables image upload during the application process before approval
  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  const hasWorkerProfile = !!workerProf;

  if (!hasWorkerProfile) {
    return NextResponse.json({ error: "Please complete your professional profile first before uploading an image" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!allowedTypes.has(file.type)) {
    return NextResponse.json(
      { error: "Upload a JPG, PNG, or WebP image" },
      { status: 400 },
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "File size must be under 5 MB" },
      { status: 400 },
    );
  }

  try {
    // Upload to Vercel Blob
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
    const blob = await put(
      `hunarlink/profiles/${session.user.id}-${crypto.randomUUID()}-${safeName}`,
      file,
      { access: "public", addRandomSuffix: false },
    );

    // Update user's image in database
    await db
      .update(user)
      .set({ image: blob.url })
      .where(eq(user.id, session.user.id));

    return NextResponse.json({ url: blob.url });
  } catch (error) {
    console.error("Error uploading profile image:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 },
    );
  }
}
