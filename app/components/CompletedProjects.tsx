"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";

interface ProjectImage {
  id: string;
  projectId: string;
  imageUrl: string;
  isPrimary: boolean;
  imageType: string;
  caption: string | null;
  displayOrder: number;
}

interface Project {
  id: string;
  projectId: string;
  title: string;
  description: string;
  serviceCategory: string;
  location: string;
  completedAt: string;
  professionalId: string;
  professionalName: string;
  customerName: string;
  slug: string;
  images: ProjectImage[];
  testimonials: any[];
}

export default function CompletedProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await fetch("/api/completed-projects?published=true");
        if (!response.ok) {
          throw new Error("Failed to fetch projects");
        }
        const data = await response.json();
        setProjects(data.projects || []);
      } catch (error) {
        console.error("Error fetching completed projects:", error);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  const categories = [
    "All",
    ...Array.from(new Set(projects.map((p) => p.serviceCategory))),
  ];

  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((p) => p.serviceCategory === selectedCategory);

  const hasProjects = filteredProjects.length > 0;
  const featuredProject = filteredProjects[0];
  const otherProjects = filteredProjects.slice(1, 4);

  // Helper to get primary or first available image
  const getProjectImage = (project: Project): string => {
    if (!project.images || project.images.length === 0) {
      return "/placeholder.jpg";
    }
    const primaryImage = project.images.find((img) => img.isPrimary);
    return primaryImage?.imageUrl || project.images[0].imageUrl;
  };

  return (
    <section
      id="completed-projects"
      className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
      suppressHydrationWarning
    >
      <div className="text-center" suppressHydrationWarning>
        {/* <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">
          Real work
        </p> */}
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl text-[#172B4D]">
          See the Work HunarLink Manages
        </h2>
        <p className="mt-1 max-w-2xl mx-auto text-[#64748B]">
          Browse completed projects from real customers and verified
          professionals.
        </p>
      </div>

      {loading ? (
        <div className="mt-12 text-center text-[#64748B]" suppressHydrationWarning>
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-12 text-center text-[#64748B]" suppressHydrationWarning>
          No completed projects available at this time.
        </div>
      ) : (
        <>
          {/* Horizontal scrollable category list */}
          <div className="mt-7 overflow-x-auto pb-4" suppressHydrationWarning>
            <div
              className="flex gap-3 min-w-max justify-center"
              suppressHydrationWarning
            >
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all ${isSelected ? "underline decoration-[#55B7DC] decoration-4 underline-offset-10" : ""}`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {hasProjects ? (
            <div className="mt-8 flex flex-col gap-6">
              {/* Featured Project */}
              {featuredProject && (
                <Link
                  href={`/our-work/${featuredProject.slug}`}
                  className="group relative block h-[300px] w-full overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Image
                    src={getProjectImage(featuredProject)}
                    alt={featuredProject.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                    sizes="100vw"
                    onError={(e) => {
                      // Fallback to placeholder on error
                      e.currentTarget.src = "/placeholder.jpg";
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-xl font-bold text-white">
                      {featuredProject.title}
                    </h3>
                  </div>
                </Link>
              )}

              {/* Other Projects - 3 Column Grid */}
              {otherProjects.length > 0 && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {otherProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/our-work/${project.slug}`}
                      className="group relative block h-[300px] overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <Image
                        src={getProjectImage(project)}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        onError={(e) => {
                          // Fallback to placeholder on error
                          e.currentTarget.src = "/placeholder.jpg";
                        }}
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                      <div className="absolute bottom-4 left-4 right-4">
                        <h3 className="text-base font-bold text-white">
                          {project.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-12 rounded-3xl border border-dashed border-[#DCE6EF] bg-[#F5F9FC] p-12 text-center">
              <h3 className="text-xl font-semibold text-[#172B4D]">
                No projects in this category
              </h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Try selecting a different category to see completed projects.
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
