"use client";

import { Plus, Calendar, Briefcase, X } from "lucide-react";
import { useState, useEffect } from "react";
import { createPortfolioProject, getProfessionalPortfolio, uploadPortfolioImage } from "@/app/actions/portfolio";
import { authClient } from "@/lib/auth-client";
import ProfessionalSidebar from "../components/ProfessionalSidebar";
import { usePathname } from "next/navigation";

interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  serviceCategory: string;
  completionDate: string | null;
  clientName: string | null;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
}

export default function ProfessionalPortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [workerProf, setWorkerProf] = useState<any>(null);
  const [isVerified, setIsVerified] = useState(false);
  const pathname = usePathname();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [clientName, setClientName] = useState("");
  const [images, setImages] = useState<{ url: string; caption?: string }[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const serviceCategories = [
    "Electrician",
    "Plumber",
    "Carpenter",
    "Painter",
    "Mason",
    "Welder",
    "Mechanic",
    "AC Technician",
    "Other",
  ];

  useEffect(() => {
    async function loadData() {
      const { data } = await authClient.getSession();
      if (data?.user) {
        setUser(data.user);
        
        // Get worker profile
        try {
          const response = await fetch("/api/professional/profile");
          const profileData = await response.json();
          if (response.ok && profileData.profile) {
            setWorkerProf(profileData.profile);
            setIsVerified(profileData.profile.verificationStatus === "VERIFIED");
          }
        } catch (error) {
          console.error("Failed to fetch profile:", error);
        }
      }
      
      const result = await getProfessionalPortfolio();
      if (result.ok && result.projects) {
        setProjects(result.projects.map((p: any) => p.project));
      }
      setLoading(false);
    }
    // loadData();
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError("");

    const result = await uploadPortfolioImage(file);

    if (!result.ok) {
      setError(result.message || "Failed to upload image");
    } else if (result.url) {
      setImages([...images, { url: result.url }]);
    }

    setUploadingImage(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    if (!title || !description || !serviceCategory) {
      setError("Please fill in all required fields");
      setPending(false);
      return;
    }

    const result = await createPortfolioProject({
      title,
      description,
      serviceCategory,
      completionDate: completionDate || undefined,
      clientName: clientName || undefined,
      images: images.length > 0 ? images : undefined,
    });

    if (!result.ok) {
      setError(result.message || "Failed to create portfolio project");
    } else {
      setMessage("Portfolio project submitted for review");
      setShowModal(false);
      // Reset form
      setTitle("");
      setDescription("");
      setServiceCategory("");
      setCompletionDate("");
      setClientName("");
      setImages([]);
      // Refresh projects
      const projectsResult = await getProfessionalPortfolio();
      if (projectsResult.ok && projectsResult.projects) {
        setProjects(projectsResult.projects.map((p: any) => p.project));
      }
    }

    setPending(false);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-[#FFF4E5] text-[#E5A23B]";
      case "APPROVED":
        return "bg-[#EAF5F0] text-[#2f765b]";
      case "REJECTED":
        return "bg-[#FEE2E2] text-[#DC2626]";
      default:
        return "bg-[#F5F5F5] text-[#60757b]";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#F8FAFC] items-center justify-center">
        <div className="text-[#64748B]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]" suppressHydrationWarning>
      {/* Sidebar */}
      <ProfessionalSidebar
        user={user}
        workerProf={workerProf}
        isVerified={isVerified}
        currentPath={pathname}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Content */}
      <main className={`flex-1 p-8 transition-all duration-300 ${sidebarOpen ? "ml-72" : "ml-0"}`}>
        <div className="max-w-6xl text-left">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-[#153443]">Portfolio Projects</h1>
              <p className="mt-2 text-[#64748B]">
                Showcase your completed work. All projects require admin approval before appearing on your public profile.
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#55B7DC] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4AA5C8]"
            >
              <Plus className="size-4" />
              Add Project
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE6EF] bg-white p-12 text-center">
              <Briefcase className="mx-auto size-16 text-[#64748B]" />
              <h3 className="mt-4 text-xl font-semibold text-[#153443]">
                No portfolio projects yet
              </h3>
              <p className="mt-2 text-[#64748B]">
                Add your completed projects to showcase your work to potential customers.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#55B7DC] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4AA5C8]"
              >
                <Plus className="size-4" />
                Add Your First Project
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-[#153443]">{project.title}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${getStatusColor(project.status)}`}>
                          {project.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#64748B]">{project.serviceCategory}</p>
                      <p className="mt-2 text-sm text-[#64748B] line-clamp-2">{project.description}</p>
                      {project.completionDate && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-[#64748B]">
                          <Calendar className="size-3" />
                          Completed {new Date(project.completionDate).toLocaleDateString()}
                        </div>
                      )}
                      {project.rejectionReason && (
                        <p className="mt-2 text-xs text-[#DC2626]">
                          <span className="font-medium">Reason:</span> {project.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add Project Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#153443]">Add Portfolio Project</h2>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-full p-2 text-[#64748B] transition hover:bg-[#F5F9FC] hover:text-[#153443]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Project Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g., Kitchen Renovation in Lahore"
                  className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Service Category *
                </label>
                <select
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                >
                  <option value="">Select category</option>
                  {serviceCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                  placeholder="Describe the project, your role, and the outcome..."
                  className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC] resize-none"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#153443]">
                    Completion Date
                  </label>
                  <input
                    type="date"
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#153443]">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client name (optional)"
                    className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Project Images
                </label>
                <div className="flex gap-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="flex-1 rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm"
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    className="rounded-lg bg-[#55B7DC] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {uploadingImage ? "Uploading..." : "Upload"}
                  </button>
                </div>
                {images.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {images.map((img, index) => (
                      <div key={index} className="relative">
                        <img
                          src={img.url}
                          alt={`Project image ${index + 1}`}
                          className="size-20 rounded-lg object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setImages(images.filter((_, i) => i !== index))}
                          className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-red-500 text-white"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                  {message}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-lg border border-[#DCE6EF] px-4 py-3 font-semibold text-[#153443] transition hover:bg-[#F5F9FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 rounded-lg bg-[#55B7DC] px-4 py-3 font-semibold text-white transition hover:bg-[#4AA5C8] disabled:opacity-60"
                >
                  {pending ? "Submitting..." : "Submit for Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
