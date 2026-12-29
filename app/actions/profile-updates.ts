"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workerProfile, profileUpdateRequest, user } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { sendEmailNotification } from "@/lib/notifications";

export async function saveProfileDraft(data: {
  profession?: string;
  bio?: string;
  skills?: string;
  experienceYears?: number;
  hourlyRate?: number | null;
  minimumCharge?: number | null;
  nextAvailableDate?: string | null;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  if (session.user.role !== "PROFESSIONAL") {
    return { ok: false, message: "Only approved professionals can edit their profile" };
  }

  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  if (!workerProf) {
    return { ok: false, message: "Professional profile not found" };
  }

  // Check if there's an existing DRAFT update request
  const [existingDraft] = await db
    .select()
    .from(profileUpdateRequest)
    .where(
      and(
        eq(profileUpdateRequest.workerProfileId, workerProf.id),
        eq(profileUpdateRequest.status, "DRAFT")
      )
    )
    .limit(1);

  const previousData = JSON.stringify({
    profession: workerProf.profession,
    bio: workerProf.bio,
    skills: workerProf.skills,
    experienceYears: workerProf.experienceYears,
    hourlyRate: workerProf.hourlyRate,
    minimumCharge: workerProf.minimumCharge,
    nextAvailableDate: workerProf.nextAvailableDate,
  });

  const newData = JSON.stringify(data);

  if (existingDraft) {
    // Update existing draft
    await db
      .update(profileUpdateRequest)
      .set({
        newData,
        updatedAt: new Date(),
      })
      .where(eq(profileUpdateRequest.id, existingDraft.id));
  } else {
    // Create new draft
    await db.insert(profileUpdateRequest).values({
      workerProfileId: workerProf.id,
      userId: session.user.id,
      status: "DRAFT",
      previousData,
      newData,
    });
  }

  return { ok: true, message: "Draft saved successfully" };
}

export async function submitProfileForReview() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  if (session.user.role !== "PROFESSIONAL") {
    return { ok: false, message: "Only approved professionals can submit profile updates" };
  }

  const [workerProf] = await db
    .select()
    .from(workerProfile)
    .where(eq(workerProfile.userId, session.user.id))
    .limit(1);

  if (!workerProf) {
    return { ok: false, message: "Professional profile not found" };
  }

  const [existingDraft] = await db
    .select()
    .from(profileUpdateRequest)
    .where(
      and(
        eq(profileUpdateRequest.workerProfileId, workerProf.id),
        eq(profileUpdateRequest.status, "DRAFT")
      )
    )
    .limit(1);

  if (!existingDraft) {
    return { ok: false, message: "No draft found to submit" };
  }

  // Update status to PENDING_REVIEW
  await db
    .update(profileUpdateRequest)
    .set({
      status: "PENDING_REVIEW",
      updatedAt: new Date(),
    })
    .where(eq(profileUpdateRequest.id, existingDraft.id));

  // Notify professional (non-blocking)
  sendEmailNotification('PROFILE_UPDATE_SUBMITTED', {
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
    sendEmailNotification('PROFILE_UPDATE_SUBMITTED', {
      recipientId: admin.id,
      recipientType: 'PROFESSIONAL',
      recipientName: admin.name,
      recipientEmail: admin.email,
    }).catch((err) => {
      console.error('Failed to send admin email notification:', err);
    });
  });

  return { ok: true, message: "Profile submitted for review" };
}

export async function getProfileUpdateStatus(sessionUser?: any) {
  let session;
  
  if (sessionUser) {
    session = { user: sessionUser };
  } else {
    session = await auth.api.getSession({ headers: await headers() });
  }
  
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

  let updateRequest = null;
  try {
    const updateRequests = await db
      .select()
      .from(profileUpdateRequest)
      .where(eq(profileUpdateRequest.workerProfileId, workerProf.id))
      .orderBy(desc(profileUpdateRequest.createdAt))
      .limit(1);
    updateRequest = updateRequests[0] || null;
  } catch (error) {
    // Table may not exist yet - this is expected during initial setup
    console.log("profile_update_request table does not exist yet, skipping");
  }

  if (!updateRequest) {
    return { ok: true, status: null };
  }

  return {
    ok: true,
    status: updateRequest.status,
    rejectionReason: updateRequest.rejectionReason,
    previousData: updateRequest.previousData,
    newData: updateRequest.newData,
  };
}

export async function getPendingProfileUpdates() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const updates = await db
    .select({
      updateRequest: profileUpdateRequest,
      user: {
        name: user.name,
        email: user.email,
        image: user.image,
      },
    })
    .from(profileUpdateRequest)
    .innerJoin(user, eq(profileUpdateRequest.userId, user.id))
    .where(eq(profileUpdateRequest.status, "PENDING_REVIEW"))
    .orderBy(desc(profileUpdateRequest.createdAt));

  return { ok: true, updates };
}

export async function approveProfileUpdate(updateRequestId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const [updateRequest] = await db
    .select()
    .from(profileUpdateRequest)
    .where(eq(profileUpdateRequest.id, updateRequestId))
    .limit(1);

  if (!updateRequest) {
    return { ok: false, message: "Update request not found" };
  }

  if (updateRequest.status !== "PENDING_REVIEW") {
    return { ok: false, message: "Update request is not pending review" };
  }

  const newData = typeof updateRequest.newData === 'string' 
    ? JSON.parse(updateRequest.newData) 
    : updateRequest.newData;

  // Update the worker profile with new data
  await db
    .update(workerProfile)
    .set({
      profession: newData.profession,
      bio: newData.bio,
      skills: newData.skills,
      experienceYears: newData.experienceYears,
      hourlyRate: newData.hourlyRate,
      minimumCharge: newData.minimumCharge,
      nextAvailableDate: newData.nextAvailableDate ? new Date(newData.nextAvailableDate as string) : undefined,
      updatedAt: new Date(),
    })
    .where(eq(workerProfile.id, updateRequest.workerProfileId));

  // Update the request status
  await db
    .update(profileUpdateRequest)
    .set({
      status: "APPROVED",
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
      approvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profileUpdateRequest.id, updateRequestId));

  // Notify professional (non-blocking)
  const [professionalUser] = await db
    .select({ name: user.name, email: user.email })
    .from(user)
    .where(eq(user.id, updateRequest.userId))
    .limit(1);

  if (professionalUser) {
    sendEmailNotification('PROFILE_UPDATE_APPROVED', {
      recipientId: updateRequest.userId,
      recipientType: 'PROFESSIONAL',
      recipientName: professionalUser.name,
      recipientEmail: professionalUser.email,
    }).catch((err) => {
      console.error('Failed to send email notification:', err);
    });
  }

  return { ok: true, message: "Profile update approved" };
}

export async function rejectProfileUpdate(updateRequestId: string, reason: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const [updateRequest] = await db
    .select()
    .from(profileUpdateRequest)
    .where(eq(profileUpdateRequest.id, updateRequestId))
    .limit(1);

  if (!updateRequest) {
    return { ok: false, message: "Update request not found" };
  }

  if (updateRequest.status !== "PENDING_REVIEW") {
    return { ok: false, message: "Update request is not pending review" };
  }

  // Update the request status
  await db
    .update(profileUpdateRequest)
    .set({
      status: "REJECTED",
      rejectionReason: reason,
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profileUpdateRequest.id, updateRequestId));

  // Notify professional (non-blocking)
  const [professionalUser] = await db
    .select({ name: user.name, email: user.email })
    .from(user)
    .where(eq(user.id, updateRequest.userId))
    .limit(1);

  if (professionalUser) {
    sendEmailNotification('PROFILE_UPDATE_REJECTED', {
      recipientId: updateRequest.userId,
      recipientType: 'PROFESSIONAL',
      recipientName: professionalUser.name,
      recipientEmail: professionalUser.email,
      rejectionReason: reason,
    }).catch((err) => {
      console.error('Failed to send email notification:', err);
    });
  }

  return { ok: true, message: "Profile update rejected" };
}

export async function requestProfileChanges(updateRequestId: string, reason: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return { ok: false, message: "Unauthorized" };
  }

  const staffRoles = ["STAFF", "ADMIN", "SUPER_ADMIN"];
  if (!staffRoles.includes(session.user.role ?? "")) {
    return { ok: false, message: "Unauthorized" };
  }

  const [updateRequest] = await db
    .select()
    .from(profileUpdateRequest)
    .where(eq(profileUpdateRequest.id, updateRequestId))
    .limit(1);

  if (!updateRequest) {
    return { ok: false, message: "Update request not found" };
  }

  if (updateRequest.status !== "PENDING_REVIEW") {
    return { ok: false, message: "Update request is not pending review" };
  }

  // Update the request status
  await db
    .update(profileUpdateRequest)
    .set({
      status: "NEEDS_CHANGES",
      rejectionReason: reason,
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profileUpdateRequest.id, updateRequestId));

  // Notify professional (non-blocking)
  const [professionalUser] = await db
    .select({ name: user.name, email: user.email })
    .from(user)
    .where(eq(user.id, updateRequest.userId))
    .limit(1);

  if (professionalUser) {
    sendEmailNotification('PROFILE_UPDATE_NEEDS_CHANGES', {
      recipientId: updateRequest.userId,
      recipientType: 'PROFESSIONAL',
      recipientName: professionalUser.name,
      recipientEmail: professionalUser.email,
      rejectionReason: reason,
    }).catch((err) => {
      console.error('Failed to send email notification:', err);
    });
  }

  return { ok: true, message: "Requested additional changes" };
}
