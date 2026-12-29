"use client";

import { useState, useEffect } from "react";
import { ProjectImageUploader } from "@/components/project-editor";
import { Dropdown } from "@/components/commen/dropdown";
import {
  createProject,
  deleteProject,
  getAdminProjects,
  updateProjectStatus,
} from "@/app/actions/projects";

const categories = [
  "Plumbing",
  "Electrical",
  "Carpentry",
  "Cleaning",
  "Painting",
  "Appliance Repair",
  "AC / Heating",
  "Home Maintenance",
  "Commercial Maintenance",
  "Other",
];

const projectTypes = [
  "Residential",
  "Commercial",
  "Hotel / Hospitality",
  "Office",
  "Shop",
  "Restaurant",
  "Property",
  "Other",
];

const clientTypes = [
  "Individual",
  "Business",
  "Government",
  "NGO",
  "Other",
];

export default function AdminOurWorkPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [statusStates, setStatusStates] = useState<Record<string, string>>({});
  const [permissionStates, setPermissionStates] = useState<Record<string, string>>({});
  const [serviceCategory, setServiceCategory] = useState("");
  const [projectType, setProjectType] = useState("");
  const [clientType, setClientType] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");

  const loadProjects = async () => {
    const result = await getAdminProjects();
    setProjects(result);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div className="mx-auto max-w-6xl" suppressHydrationWarning>
      <h1 className="text-3xl font-bold text-[#172B4D]">Our Work / Completed Projects</h1>
      <p className="mt-2 text-[#64748B]">
        Showcase completed projects with images and descriptions. Public publishing requires approved client permission.
      </p>
      <div className="mt-3 rounded-xl bg-[#FFF4E5] border border-[#E5A23B]/20 p-3 text-sm text-[#E5A23B]">
        Only real completed projects may be added. Never publish private client information without permission.
      </div>
      <div className="mt-3 rounded-xl bg-[#E8F4F8] border border-[#55B7DC]/20 p-3 text-sm text-[#55B7DC]">
        <strong>To show on frontend:</strong> Set Status to <strong>PUBLISHED</strong> AND Permission to <strong>APPROVED</strong>
      </div>
      <form
        action={createProject}
        className="mt-8 rounded-3xl border border-[#DCE6EF] bg-white p-6"
      >
        {/* Basic Information Section */}
        <div className="mb-8">
          <h3 className="mb-4 text-lg font-semibold text-[#172B4D]">Basic Information</h3>
          <div className="grid gap-4">
            <input
              name="title"
              required
              placeholder="Project title"
              className="rounded-xl border border-[#DCE6EF] p-3"
            />
            <input type="hidden" name="serviceCategory" value={serviceCategory} />
            <input type="hidden" name="projectType" value={projectType} />
            <input type="hidden" name="clientType" value={clientType} />
            <Dropdown
              options={categories}
              value={serviceCategory}
              onChange={setServiceCategory}
              placeholder="Service Category"
              className="rounded-xl"
            />
            <Dropdown
              options={projectTypes}
              value={projectType}
              onChange={setProjectType}
              placeholder="Project Type"
              className="rounded-xl"
            />
            <Dropdown
              options={clientTypes}
              value={clientType}
              onChange={setClientType}
              placeholder="Client Type"
              className="rounded-xl"
            />
          </div>
        </div>

        {/* Project Details Section */}
        <div className="mb-8">
          <h3 className="mb-4 text-lg font-semibold text-[#172B4D]">Project Details</h3>
          <div className="grid gap-4">
            <textarea
              name="clientRequirement"
              placeholder="Solution Request (What the client needed)"
              className="min-h-24 rounded-xl border border-[#DCE6EF] p-3"
            />
            <textarea
              name="workPerformed"
              placeholder="Client Requirement (What was required)"
              className="min-h-24 rounded-xl border border-[#DCE6EF] p-3"
            />
            <textarea
              name="solution"
              placeholder="Solution (How we solved it)"
              className="min-h-24 rounded-xl border border-[#DCE6EF] p-3"
            />
          </div>
        </div>

        {/* Images Section */}
        <div className="mb-8">
          <h3 className="mb-4 text-lg font-semibold text-[#172B4D]">Project Images</h3>
          <div className="grid gap-4">
            <div className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste image URL here"
                className="flex-1 rounded-xl border border-[#DCE6EF] p-3"
              />
              <button
                type="button"
                onClick={() => {
                  if (newImageUrl) {
                    setImageUrls([...imageUrls, newImageUrl]);
                    setNewImageUrl("");
                  }
                }}
                className="rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white"
              >
                Add
              </button>
            </div>
            {imageUrls.length > 0 && (
              <div className="grid gap-2">
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex items-center gap-2 rounded-xl border border-[#DCE6EF] p-3">
                    <img src={url} alt="Preview" className="h-16 w-16 rounded-lg object-cover" />
                    <input type="hidden" name={`imageUrl_${index}`} value={url} />
                    <span className="flex-1 truncate text-sm text-[#64748B]">{url}</span>
                    <button
                      type="button"
                      onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== index))}
                      className="rounded-lg border border-[#DC5555]/30 px-3 py-2 text-xs font-semibold text-[#DC5555]"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button className="rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white">
          Save draft
        </button>
      </form>
      <div className="mt-8 space-y-5">
        {projects.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DCE6EF] p-10 text-center text-[#64748B]">
            No projects yet. Add a real completed project above.
          </div>
        ) : (
          projects.map((project) => (
            <article
              key={project.id}
              className="rounded-3xl border border-[#DCE6EF] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-[#172B4D]">{project.title}</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    {project.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={updateProjectStatus}>
                    <input type="hidden" name="id" value={project.id} />
                    <input type="hidden" name="status" value={statusStates[project.id] || project.status} />
                    <input type="hidden" name="clientPermissionStatus" value={permissionStates[project.id] || project.clientPermissionStatus} />
                    <Dropdown
                      options={[
                        { label: "DRAFT", value: "DRAFT" },
                        { label: "INTERNAL_REVIEW", value: "INTERNAL_REVIEW" },
                        { label: "CLIENT_PERMISSION_PENDING", value: "CLIENT_PERMISSION_PENDING" },
                        { label: "READY_TO_PUBLISH", value: "READY_TO_PUBLISH" },
                        { label: "PUBLISHED", value: "PUBLISHED" },
                        { label: "ARCHIVED", value: "ARCHIVED" }
                      ]}
                      value={statusStates[project.id] || project.status}
                      onChange={(value) => setStatusStates(prev => ({ ...prev, [project.id]: value }))}
                      className="rounded-lg border border-[#DCE6EF] p-2 text-xs"
                    />
                    <Dropdown
                      options={[
                        { label: "NOT_REQUESTED", value: "NOT_REQUESTED" },
                        { label: "REQUESTED", value: "REQUESTED" },
                        { label: "APPROVED", value: "APPROVED" },
                        { label: "DECLINED", value: "DECLINED" }
                      ]}
                      value={permissionStates[project.id] || project.clientPermissionStatus}
                      onChange={(value) => setPermissionStates(prev => ({ ...prev, [project.id]: value }))}
                      className="rounded-lg border border-[#DCE6EF] p-2 text-xs"
                    />
                    <button className="ml-2 rounded-lg bg-[#55B7DC] px-3 py-2 text-xs font-semibold text-white">
                      Update
                    </button>
                  </form>
                  <form action={deleteProject}>
                    <input type="hidden" name="id" value={project.id} />
                    <button className="rounded-lg border border-[#DC5555]/30 px-3 py-2 text-xs font-semibold text-[#DC5555]">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
              <p className="mt-4 text-sm text-[#64748B] line-clamp-2">
                {project.workPerformed || 'No description available'}
              </p>
              <div className="mt-4">
                <ProjectImageUploader projectId={project.id} />
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
