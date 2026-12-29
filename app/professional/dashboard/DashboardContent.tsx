"use client";

import { useState, useEffect } from "react";
import {
  BriefcaseBusiness,
  Clock,
  TrendingUp,
  DollarSign,
} from "lucide-react";
import ProfessionalSidebar from "../components/ProfessionalSidebar";
import { usePathname } from "next/navigation";
import MobileBottomNav from "@/components/MobileBottomNav";
import { authClient } from "@/lib/auth-client";

interface DashboardContentProps {
  user: any;
  stats: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    earnings: number;
  };
  workerProf: any;
  isVerified: boolean;
}

export default function DashboardContent({
  user,
  stats,
  workerProf,
  isVerified,
}: DashboardContentProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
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
      <main className={`flex-1 p-4 sm:p-6 md:p-8 transition-all duration-300 pb-20 lg:pb-8 ${sidebarOpen ? "lg:ml-72" : "ml-0"}`}>
        <div className="max-w-6xl text-left">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#153443]">Dashboard</h1>
            <p className="mt-1 sm:mt-2 text-sm sm:text-base text-[#64748B]">Welcome back, {user.name || "Professional"}</p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-4 mb-6 sm:mb-8">
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <BriefcaseBusiness className="size-5 sm:size-6 text-[#55B7DC]" />
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold text-[#153443]">{stats.total}</p>
              <h2 className="mt-1 text-xs sm:text-sm font-bold text-[#64748B]">Total Work</h2>
            </div>
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <Clock className="size-5 sm:size-6 text-[#55B7DC]" />
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold text-[#153443]">{stats.pending}</p>
              <h2 className="mt-1 text-xs sm:text-sm font-bold text-[#64748B]">Pending</h2>
            </div>
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <TrendingUp className="size-5 sm:size-6 text-[#55B7DC]" />
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold text-[#153443]">{stats.inProgress}</p>
              <h2 className="mt-1 text-xs sm:text-sm font-bold text-[#64748B]">In Progress</h2>
            </div>
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <DollarSign className="size-5 sm:size-6 text-[#55B7DC]" />
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold text-[#153443]">Rs. {stats.earnings.toLocaleString()}</p>
              <h2 className="mt-1 text-xs sm:text-sm font-bold text-[#64748B]">Earnings</h2>
            </div>
          </div>

          {/* Work Overview Graph */}
          <div className="rounded-2xl sm:rounded-3xl border border-[#DCE6EF] bg-white p-4 sm:p-6 md:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-bold text-[#153443]">Work Overview</h2>
            <div className="mt-4 sm:mt-6 flex items-end gap-2 sm:gap-4 h-32 sm:h-40">
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-[#55B7DC] rounded-t" style={{ height: `${stats.total > 0 ? (stats.total / Math.max(stats.total, 1)) * 100 : 10}%` }}></div>
                <p className="mt-1 sm:mt-2 text-xs sm:text-sm font-medium text-[#64748B]">Total</p>
                <p className="text-base sm:text-lg font-bold text-[#153443]">{stats.total}</p>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-[#f5b841] rounded-t" style={{ height: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%` }}></div>
                <p className="mt-1 sm:mt-2 text-xs sm:text-sm font-medium text-[#64748B]">Pending</p>
                <p className="text-base sm:text-lg font-bold text-[#153443]">{stats.pending}</p>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-[#2563eb] rounded-t" style={{ height: `${stats.total > 0 ? (stats.inProgress / stats.total) * 100 : 0}%` }}></div>
                <p className="mt-1 sm:mt-2 text-xs sm:text-sm font-medium text-[#64748B]">In Progress</p>
                <p className="text-base sm:text-lg font-bold text-[#153443]">{stats.inProgress}</p>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-[#2f765b] rounded-t" style={{ height: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}></div>
                <p className="mt-1 sm:mt-2 text-xs sm:text-sm font-medium text-[#64748B]">Completed</p>
                <p className="text-base sm:text-lg font-bold text-[#153443]">{stats.completed}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Mobile Bottom Navigation */}
      <MobileBottomNav role={userRole || "PROFESSIONAL"} />
    </div>
  );
}
