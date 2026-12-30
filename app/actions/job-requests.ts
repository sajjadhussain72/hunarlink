"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  jobRequest,
  serviceCategory,
} from "@/lib/db/schema";

const jobRequestSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  categoryId: z.string().uuid().optional(),
  requiredSkills: z.string().trim().min(1).max(500),
  location: z.string().trim().min(5).max(300),
  districtId: z.string().uuid().optional(),
  cityTownId: z.string().uuid().optional(),
  areaId: z.string().uuid().optional(),
  budgetType: z.enum(["FIXED", "NEGOTIABLE"]),
  budgetMin: z.coerce.number().int().min(0).optional(),
  budgetMax: z.coerce.number().int().min(0).optional(),
  pricingType: z.enum(["HOURLY", "DAILY", "WEEKLY", "MONTHLY", "FIXED_CONTRACT"]),
  professionalsRequired: z.coerce.number().int().min(1).max(50).default(1),
  experienceRequired: z.string().trim().max(200).optional(),
  preferredStartDate: z.string().optional(),
  expectedCompletionDate: z.string().optional(),
  additionalInstructions: z.string().trim().max(1000).optional(),
  images: z.array(z.string()).optional(),
});

export async function createJobRequest(
  input: z.infer<typeof jobRequestSchema>,
) {
  const parsed = jobRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the job details and try again.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return {
      ok: false,
      message: "Please sign in to post a job.",
    };
  }

  // Verify category exists if categoryId is provided
  if (parsed.data.categoryId) {
    const [category] = await db
      .select({ id: serviceCategory.id, name: serviceCategory.name })
      .from(serviceCategory)
      .where(eq(serviceCategory.id, parsed.data.categoryId))
      .limit(1);

    if (!category) {
      return { ok: false, message: "Invalid service category." };
    }
  }

  // Create job request
  const [job] = await db
    .insert(jobRequest)
    .values({
      customerId: session.user.id,
      categoryId: parsed.data.categoryId || null,
      title: parsed.data.title,
      description: parsed.data.description,
      location: parsed.data.location,
      areaId: parsed.data.areaId,
      preferredDate: parsed.data.preferredStartDate
        ? new Date(`${parsed.data.preferredStartDate}T00:00:00Z`)
        : undefined,
      preferredTime: parsed.data.expectedCompletionDate || undefined,
      budgetMin: parsed.data.budgetMin,
      budgetMax: parsed.data.budgetMax,
      status: "OPEN",
    })
    .returning({ id: jobRequest.id });

  revalidatePath("/dashboard/jobs");
  return { ok: true, jobId: job.id };
}

export async function getCustomerJobs() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return { ok: false, jobs: [] };

  const jobs = await db
    .select({
      id: jobRequest.id,
      title: jobRequest.title,
      description: jobRequest.description,
      location: jobRequest.location,
      budgetMin: jobRequest.budgetMin,
      budgetMax: jobRequest.budgetMax,
      status: jobRequest.status,
      createdAt: jobRequest.createdAt,
      categoryName: serviceCategory.name,
    })
    .from(jobRequest)
    .leftJoin(serviceCategory, eq(jobRequest.categoryId, serviceCategory.id))
    .where(eq(jobRequest.customerId, session.user.id))
    .orderBy(jobRequest.createdAt);

  return { ok: true, jobs };
}

export async function requireCustomerForJob() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/post-job");
  return session;
}
