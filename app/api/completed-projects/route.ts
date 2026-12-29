import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { completedProject, completedProjectImage, completedProjectTestimonial } from "@/lib/db/schema";
import { eq, isNotNull, and, desc } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url) as URL;
    const category = searchParams.get("category");
    const publishedOnly = searchParams.get("published") === "true";

    const projects = await db
      .select({
        project: completedProject,
      })
      .from(completedProject)
      .where(
        publishedOnly ? isNotNull(completedProject.publishedAt) : undefined
      )
      .orderBy(desc(completedProject.createdAt));

    // Fetch images and testimonials for each project
    const projectsWithDetails = await Promise.all(
      projects.map(async (p) => {
        const images = await db
          .select()
          .from(completedProjectImage)
          .where(eq(completedProjectImage.projectId, p.project.id))
          .orderBy(completedProjectImage.displayOrder);

        const testimonials = await db
          .select()
          .from(completedProjectTestimonial)
          .where(eq(completedProjectTestimonial.projectId, p.project.id));

        return {
          ...p.project,
          images: images.map(img => ({
            ...img,
            isPrimary: img.displayOrder === 0, // First image is primary
          })),
          testimonials,
        };
      })
    );

    return NextResponse.json({ projects: projectsWithDetails });
  } catch (error) {
    console.error("Error fetching completed projects:", error);
    return NextResponse.json(
      { message: "Failed to fetch completed projects" },
      { status: 500 }
    );
  }
}
