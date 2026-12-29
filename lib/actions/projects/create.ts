"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { completedProject, completedProjectImage } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth/staff";

export async function createProject(form: FormData) {
  const user = await requireStaff();
  const title = String(form.get("title") ?? "").trim();
  const slug = String(form.get("title") ?? title)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (!title) throw new Error("Title is required");
  
  const serviceCategory = String(form.get("serviceCategory") ?? "Other");
  const projectType = String(form.get("projectType") ?? "Other");
  const clientType = String(form.get("clientType") ?? "Other");
  
  const project = await db
    .insert(completedProject)
    .values({
      projectId: `HL-PROJECT-${Date.now()}`,
      title,
      slug,
      serviceCategory,
      projectType,
      clientType,
      clientName: undefined,
      displayClientPublicly: false,
      overview: String(form.get("workPerformed") ?? ""),
      clientRequirement: String(form.get("clientRequirement") ?? ""),
      workPerformed: String(form.get("workPerformed") ?? ""),
      challenges: undefined,
      solution: String(form.get("solution") ?? ""),
      result: String(form.get("solution") ?? ""),
      completionDate: undefined,
      clientPermissionStatus: "NOT_REQUESTED",
      status: "DRAFT",
      createdBy: user.id,
      updatedBy: user.id,
    })
    .returning();
  
  // Handle image URLs
  const projectId = project[0].id;
  let imageIndex = 0;
  while (true) {
    const imageUrl = String(form.get(`imageUrl_${imageIndex}`) ?? "");
    if (!imageUrl) break;
    await db.insert(completedProjectImage).values({
      projectId,
      imageUrl,
      imageType: "GALLERY",
      altText: title,
      displayOrder: imageIndex,
    });
    imageIndex++;
  }
  
  revalidatePath("/admin/our-work");
  revalidatePath("/our-work");
}

export async function addProjectImage(form: FormData) {
  await requireStaff();
  const projectId = String(form.get("projectId") ?? "");
  const imageUrl = String(form.get("imageUrl") ?? "");
  const altText = String(form.get("altText") ?? "").trim();
  if (!projectId || !imageUrl || !altText)
    throw new Error("Project, image, and alt text are required");
  await db
    .insert(completedProjectImage)
    .values({
      projectId,
      imageUrl,
      imageType: String(form.get("imageType") ?? "GALLERY"),
      caption: String(form.get("caption") ?? "") || undefined,
      altText,
      displayOrder: Number(form.get("displayOrder") ?? 0) || 0,
    });
  revalidatePath("/admin/our-work");
  revalidatePath("/our-work");
}
