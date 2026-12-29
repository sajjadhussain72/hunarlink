"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { professionalPortfolio, professionalPortfolioImage, workerProfile, user } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { put } from "@vercel/blob";
import { sendEmailNotification } from "@/lib/notifications";

export async function createPortfolioProject(data: {
  title: string;
  description: string;
  serviceCategory: string;
  completionDate?: string;
  clientName?: string;
  images?: { url: string; caption?: string }[];
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  if (session.user.role !== "PROFESSIONAL") {
    return { ok: false, message: "Only approved professionals can add portfolio projects" };
  }

  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  if (!workerProf) {
    return { ok: false, message: "Professional profile not found" };
  }

  try {
    // Create portfolio project
    const [project] = await db
      .insert(professionalPortfolio)
      .values({
        workerProfileId: workerProf.id,
        title: data.title,
        description: data.description,
        serviceCategory: data.serviceCategory,
        completionDate: data.completionDate || undefined,
        clientName: data.clientName,
        status: "PENDING",
      })
      .returning();

    // Add images if provided
    if (data.images && data.images.length > 0) {
      await db.insert(professionalPortfolioImage).values(
        data.images.map((img, index) => ({
          portfolioId: project.id,
          imageUrl: img.url,
          caption: img.caption,
          displayOrder: index,
        }))
      );
    }

    // Notify professional (non-blocking)
    sendEmailNotification('PORTFOLIO_SUBMITTED', {
      recipientId: session.user.id,
      recipientType: 'PROFESSIONAL',
      recipientName: session.user.name,
      recipientEmail: session.user.email,
    }).catch((err) => {
      console.error('Failed to send email notification:', err);
    });

    // Notify admins (non-blocking)
    const admins = await db
      .select({ name: user.name, email: user.email, id: user.id })
      .from(user)
      .where(eq(user.role, 'ADMIN'));

    admins.forEach((admin) => {
      sendEmailNotification('PORTFOLIO_SUBMITTED', {
        recipientId: admin.id,
        recipientType: 'PROFESSIONAL',
        recipientName: admin.name,
        recipientEmail: admin.email,
      }).catch((err) => {
        console.error('Failed to send admin email notification:', err);
      });
    });

    return { ok: true, message: "Portfolio project submitted for review", projectId: project.id };
  } catch (error) {
    console.error("Error creating portfolio project:", error);
    return { ok: false, message: "Failed to create portfolio project" };
  }
}

export async function getProfessionalPortfolio() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  if (!workerProf) {
    return { ok: false, message: "Professional profile not found" };
  }

  const projects = await db
    .select({
      project: professionalPortfolio,
    })
    .from(professionalPortfolio)
    .where(eq(professionalPortfolio.workerProfileId, workerProf.id))
    .orderBy(desc(professionalPortfolio.createdAt));

  return { ok: true, projects };
}

export async function getPendingPortfolioProjects() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const projects = await db
    .select()
    .from(professionalPortfolio)
    .where(eq(professionalPortfolio.status, "PENDING"))
    .orderBy(desc(professionalPortfolio.createdAt));

  return { ok: true, projects };
}

export async function approvePortfolioProject(projectId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const [project] = await db
    .select()
    .from(professionalPortfolio)
    .where(eq(professionalPortfolio.id, projectId))
    .limit(1);

  if (!project) {
    return { ok: false, message: "Project not found" };
  }

  await db
    .update(professionalPortfolio)
    .set({
      status: "APPROVED",
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(professionalPortfolio.id, projectId));

  // Get the professional user to notify
  const [workerProf] = await db
    .select({ userId: workerProfile.userId })
    .from(workerProfile)
    .where(eq(workerProfile.id, project.workerProfileId))
    .limit(1);

  if (workerProf) {
    const [professionalUser] = await db
      .select({ name: user.name, email: user.email })
      .from(user)
      .where(eq(user.id, workerProf.userId))
      .limit(1);

    if (professionalUser) {
      sendEmailNotification('PORTFOLIO_APPROVED', {
        recipientId: workerProf.userId,
        recipientType: 'PROFESSIONAL',
        recipientName: professionalUser.name,
        recipientEmail: professionalUser.email,
      }).catch((err) => {
        console.error('Failed to send email notification:', err);
      });
    }
  }

  return { ok: true, message: "Portfolio project approved" };
}

export async function rejectPortfolioProject(projectId: string, reason: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const [project] = await db
    .select()
    .from(professionalPortfolio)
    .where(eq(professionalPortfolio.id, projectId))
    .limit(1);

  if (!project) {
    return { ok: false, message: "Project not found" };
  }

  await db
    .update(professionalPortfolio)
    .set({
      status: "REJECTED",
      rejectionReason: reason,
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(professionalPortfolio.id, projectId));

  // Get the professional user to notify
  const [workerProf] = await db
    .select({ userId: workerProfile.userId })
    .from(workerProfile)
    .where(eq(workerProfile.id, project.workerProfileId))
    .limit(1);

  if (workerProf) {
    const [professionalUser] = await db
      .select({ name: user.name, email: user.email })
      .from(user)
      .where(eq(user.id, workerProf.userId))
      .limit(1);

    if (professionalUser) {
      sendEmailNotification('PORTFOLIO_REJECTED', {
        recipientId: workerProf.userId,
        recipientType: 'PROFESSIONAL',
        recipientName: professionalUser.name,
        recipientEmail: professionalUser.email,
        rejectionReason: reason,
      }).catch((err) => {
        console.error('Failed to send email notification:', err);
      });
    }
  }

  return { ok: true, message: "Portfolio project rejected" };
}

export async function uploadPortfolioImage(file: File) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  if (session.user.role !== "PROFESSIONAL") {
    return { ok: false, message: "Only professionals can upload portfolio images" };
  }

  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
  const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

  if (!allowedTypes.has(file.type)) {
    return { ok: false, message: "Upload a JPG, PNG, or WebP image" };
  }

  if (file.size > MAX_SIZE) {
    return { ok: false, message: "File size must be under 5 MB" };
  }

  try {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
    const blob = await put(
      `hunarlink/portfolio/${session.user.id}-${crypto.randomUUID()}-${safeName}`,
      file,
      { access: "public", addRandomSuffix: false },
    );

    return { ok: true, url: blob.url };
  } catch (error) {
    console.error("Error uploading portfolio image:", error);
    return { ok: false, message: "Failed to upload image" };
  }
}
