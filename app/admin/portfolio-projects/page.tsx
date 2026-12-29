import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, Briefcase, Calendar, Image as ImageIcon, Clock } from "lucide-react";
import { getPendingPortfolioProjects, approvePortfolioProject, rejectPortfolioProject } from "@/app/actions/portfolio";
import { revalidatePath } from "next/cache";

export default async function AdminPortfolioProjectsPage() {
  const result = await getPendingPortfolioProjects();
  const projects = result.ok ? result.projects : [];

  async function handleApprove(projectId: string) {
    "use server";
    await approvePortfolioProject(projectId);
    revalidatePath("/admin/portfolio-projects");
  }

  async function handleReject(formData: FormData) {
    "use server";
    const projectId = formData.get("projectId") as string;
    const reason = formData.get("reason") as string;
    await rejectPortfolioProject(projectId, reason);
    revalidatePath("/admin/portfolio-projects");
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

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
        >
          <ArrowLeft className="size-4" />
          Back to Admin Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Portfolio Project Reviews
          </h1>
          <p className="mt-2 text-[#64748B]">
            Review and approve professional portfolio projects
          </p>
        </div>

        {!projects || projects.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-12 text-center">
            <Clock className="mx-auto size-16 text-[#64748B]" />
            <h3 className="mt-4 text-xl font-semibold text-[#172B4D]">
              No pending portfolio projects
            </h3>
            <p className="mt-2 text-[#64748B]">
              Portfolio project submissions will appear here when professionals add new projects.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-full bg-[#55B7DC] text-white">
                        <Briefcase className="size-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[#172B4D]">{project.title}</h3>
                        <p className="text-sm text-[#64748B]">{project.serviceCategory}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-[#172B4D]">Description:</span>{" "}
                        <span className="text-[#64748B]">{project.description}</span>
                      </div>
                      {project.completionDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="size-4 text-[#64748B]" />
                          <span className="text-[#64748B]">
                            Completed {new Date(project.completionDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {project.clientName && (
                        <div>
                          <span className="font-medium text-[#172B4D]">Client:</span>{" "}
                          <span className="text-[#64748B]">{project.clientName}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-[#64748B]">
                        <Clock className="size-3" />
                        Submitted {new Date(project.createdAt).toLocaleDateString()} at{" "}
                        {new Date(project.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <form action={handleApprove.bind(null, project.id)}>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2f765b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#256b4f]"
                      >
                        <CheckCircle2 className="size-4" />
                        Approve
                      </button>
                    </form>
                    <form action={handleReject}>
                      <input type="hidden" name="projectId" value={project.id} />
                      <div className="space-y-2">
                        <textarea
                          name="reason"
                          required
                          rows={2}
                          placeholder="Rejection reason..."
                          className="w-full rounded-lg border border-[#DCE6EF] px-3 py-2 text-sm outline-none focus:border-[#55B7DC]"
                        />
                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-[#DC2626] px-4 py-2 text-sm font-semibold text-[#DC2626] transition hover:bg-[#DC2626] hover:text-white"
                        >
                          <XCircle className="size-4" />
                          Reject
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
