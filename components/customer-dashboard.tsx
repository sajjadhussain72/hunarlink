"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Headphones,
  MapPin,
  Phone,
  UserRound,
  Wrench,
  Briefcase,
  FileText,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import MobileBottomNav from "@/components/MobileBottomNav";
import { authClient } from "@/lib/auth-client";

const contactPhone = process.env.NEXT_PUBLIC_HUNARLINK_PHONE ?? "";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function CustomerDashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<"CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "STAFF" | "SUPER_ADMIN" | null>(null);

  useEffect(() => {
    async function getUserRole() {
      try {
        const { data: session } = await authClient.getSession();
        if (session?.user?.role) {
          setUserRole(session.user.role as any);
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
      }
    }
    getUserRole();
  }, []);

  const navItems = [
    { href: "/dashboard", icon: Briefcase, label: "Overview" },
    { href: "/professionals", icon: UserRound, label: "Hire a Professional" },
    { href: "/post-job", icon: FileText, label: "Post a Job" },
    { href: "/book-service", icon: Wrench, label: "Request a Service" },
    { href: "/dashboard/jobs", icon: Briefcase, label: "My Job Posts" },
    { href: "/dashboard/service-requests", icon: CalendarDays, label: "My Service Requests" },
    { href: "/dashboard/appointments", icon: CalendarDays, label: "Appointments" },
    { href: "/support", icon: Headphones, label: "Messages & Support" },
    { href: "/dashboard/notifications", icon: Bell, label: "Notifications" },
    { href: "/dashboard/profile", icon: UserRound, label: "My Profile" },
    { href: "/dashboard/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F9FC]">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between border-b border-[#DCE6EF] bg-white px-5 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-[#172B4D]">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#55B7DC] text-white">
            <Wrench className="size-4" />
          </span>
          Hunar<span className="text-[#55B7DC]">Link</span>
        </Link>
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9FC]"
        >
          <Menu className="size-6" />
        </button>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 w-72 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <Link href="/" className="flex items-center gap-2 font-semibold text-[#172B4D]">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#55B7DC] text-white">
                  <Wrench className="size-4" />
                </span>
                Hunar<span className="text-[#55B7DC]">Link</span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9FC]"
              >
                <X className="size-6" />
              </button>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    pathname === item.href
                      ? "bg-[#E8F4F8] text-[#55B7DC]"
                      : "text-[#64748B] hover:bg-[#F5F9FC] hover:text-[#172B4D]"
                  }`}
                >
                  <item.icon className="size-5" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r border-[#DCE6EF] bg-white p-5">
          <Link href="/" className="flex items-center gap-2 font-semibold text-[#172B4D] mb-8">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
              <Wrench className="size-5" />
            </span>
            Hunar<span className="text-[#55B7DC]">Link</span>
          </Link>
          <nav className="flex-1 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  pathname === item.href
                    ? "bg-[#E8F4F8] text-[#55B7DC]"
                    : "text-[#64748B] hover:bg-[#F5F9FC] hover:text-[#172B4D]"
                }`}
              >
                <item.icon className="size-5" />
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/sign-in"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#DC5555] hover:bg-[#FEF2F2]"
          >
            <LogOut className="size-5" />
            Logout
          </Link>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-5 py-8 md:px-8 md:py-12 pb-20 md:pb-12">{children}</main>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <MobileBottomNav role={userRole || "CUSTOMER"} />
    </div>
  );
}

export function CustomerDashboard() {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#55B7DC]">
            Customer dashboard
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.04em] text-[#172B4D]">
            Your HunarLink services
          </h1>
          <p className="mt-3 max-w-xl text-[#64748B]">
            Choose how you'd like to get service - hire a professional, post a job,
            or request a service directly from our team.
          </p>
        </div>

        {/* Three Action Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Link
            href="/professionals"
            className="group rounded-2xl border border-[#DCE6EF] bg-white p-6 transition hover:border-[#55B7DC] hover:shadow-md"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#E8F4F8] text-[#55B7DC]">
              <UserRound className="size-6" />
            </div>
            <h2 className="mt-5 font-semibold text-[#172B4D] text-lg">
              Hire a Professional
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Browse verified professionals, view profiles and portfolios, and
              select the right pro for your needs.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#55B7DC] group-hover:underline">
              Browse Professionals
              <ArrowRight className="size-4" />
            </div>
          </Link>

          <Link
            href="/post-job"
            className="group rounded-2xl border border-[#DCE6EF] bg-white p-6 transition hover:border-[#55B7DC] hover:shadow-md"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#E8F4F8] text-[#55B7DC]">
              <FileText className="size-6" />
            </div>
            <h2 className="mt-5 font-semibold text-[#172B4D] text-lg">
              Post a Job
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Post your project requirements with details, budget, and timeline.
              We'll find the right professional for you.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#55B7DC] group-hover:underline">
              Post a Job
              <ArrowRight className="size-4" />
            </div>
          </Link>

          <Link
            href="/book-service"
            className="group rounded-2xl border border-[#DCE6EF] bg-white p-6 transition hover:border-[#55B7DC] hover:shadow-md"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#E8F4F8] text-[#55B7DC]">
              <Wrench className="size-6" />
            </div>
            <h2 className="mt-5 font-semibold text-[#172B4D] text-lg">
              Request a Service
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Tell us what you need and we'll coordinate the right professional.
              Simple and hassle-free.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#55B7DC] group-hover:underline">
              Request Service
              <ArrowRight className="size-4" />
            </div>
          </Link>
        </div>

        {/* Stats Section */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
            <p className="text-sm font-semibold text-[#64748B]">Total Requests</p>
            <p className="mt-2 text-3xl font-bold text-[#172B4D]">0</p>
          </div>
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
            <p className="text-sm font-semibold text-[#64748B]">Active Jobs</p>
            <p className="mt-2 text-3xl font-bold text-[#172B4D]">0</p>
          </div>
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
            <p className="text-sm font-semibold text-[#64748B]">Pending Confirmations</p>
            <p className="mt-2 text-3xl font-bold text-[#172B4D]">0</p>
          </div>
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
            <p className="text-sm font-semibold text-[#64748B]">Completed Services</p>
            <p className="mt-2 text-3xl font-bold text-[#172B4D]">0</p>
          </div>
        </div>

        {/* Info Section */}
        <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="rounded-3xl bg-[#455575] p-7 text-white md:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#55B7DC]">
                  Service relationship
                </p>
                <h2 className="mt-3 text-2xl font-bold">
                  HunarLink manages the details
                </h2>
                <p className="mt-3 max-w-lg leading-7 text-white/70">
                  Your request, scheduling, pricing, communication, and follow-up
                  are handled by our service team. You never need to chase
                  individual professionals.
                </p>
              </div>
              <CheckCircle2 className="shrink-0 text-[#55B7DC]" />
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`tel:${contactPhone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#55B7DC] px-4 py-3 font-semibold text-white hover:bg-[#4A9FC2]"
              >
                <Phone className="size-4" /> Call HunarLink
              </Link>
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 font-semibold text-white hover:bg-white/10"
              >
                <UserRound className="size-4" /> Client contact
              </button>
            </div>
          </div>

          <aside className="rounded-3xl border border-[#DCE6EF] bg-white p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#55B7DC]">
              Your contact details
            </p>
            <h2 className="mt-3 text-xl font-semibold text-[#172B4D]">
              Keep them current
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#64748B]">
              We use these details to confirm appointments and service updates.
            </p>
            <div className="mt-5 flex flex-col gap-3 text-sm">
              <p className="flex gap-3">
                <Phone className="text-[#55B7DC]" /> Your registered phone
              </p>
              <p className="flex gap-3">
                <MapPin className="text-[#55B7DC]" /> Your saved service address
              </p>
            </div>
            {profileOpen && (
              <div className="mt-5 rounded-xl bg-[#F5F9FC] p-4 text-sm text-[#64748B]">
                To update your name, phone, or address, contact the HunarLink
                service team so your active requests stay accurate.
              </div>
            )}
          </aside>
        </section>
      </div>
    </CustomerDashboardLayout>
  );
}
