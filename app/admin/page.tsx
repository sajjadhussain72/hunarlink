'use client'

import Link from "next/link";
import { BriefcaseBusiness, CheckCircle2, Clock, Users, TrendingUp, Calendar } from "lucide-react";
import { useState, useEffect } from "react";

interface AdminStats {
  totalCustomers: number;
  totalProfessionals: number;
  pendingProfessionals: number;
  totalRequests: number;
  pendingRequests: number;
  completedRequests: number;
  inProgressRequests: number;
  todayRequests: number;
  activeCategories: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        setStats(data.stats);
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const completionRate = stats && stats.totalRequests > 0
    ? ((stats.completedRequests / stats.totalRequests) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#55B7DC]">Today at HunarLink</p>
          <h2 className="mt-1 sm:mt-2 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#172B4D]">
            Good morning, team.
          </h2>
          <p className="mt-2 sm:mt-3 max-w-2xl text-xs sm:text-base text-[#64748B]">
            A calm workspace for every booking, conversation, and service in
            motion.
          </p>
        </div>
        <Link
          href="/admin/service-requests"
          className="inline-flex h-fit items-center justify-center rounded-xl bg-[#55B7DC] px-4 sm:px-5 py-2.5 sm:py-3 text-sm sm:text-base font-semibold text-white shadow-sm transition hover:bg-[#4A9FC2]"
        >
          Review bookings <span className="ml-2">→</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center text-[#64748B]">Loading statistics...</div>
      ) : stats ? (
        <>
          {/* Stats Cards */}
          <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <BriefcaseBusiness className="size-5 sm:size-6 text-[#55B7DC]" />
                <span className="text-xs font-semibold text-[#16A36A]">Total</span>
              </div>
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#172B4D]">{stats.totalRequests}</p>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B]">Total Requests</p>
            </div>
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <CheckCircle2 className="size-5 sm:size-6 text-[#16A36A]" />
                <span className="text-xs font-semibold text-[#16A36A]">{completionRate}%</span>
              </div>
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#172B4D]">{stats.completedRequests}</p>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B]">Completed</p>
            </div>
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <Clock className="size-5 sm:size-6 text-[#E5A23B]" />
                <span className="text-xs font-semibold text-[#E5A23B]">Pending</span>
              </div>
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#172B4D]">{stats.pendingRequests}</p>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B]">Pending Requests</p>
            </div>
            <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <Users className="size-5 sm:size-6 text-[#55B7DC]" />
                <span className="text-xs font-semibold text-[#16A36A]">Today</span>
              </div>
              <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-semibold text-[#172B4D]">{stats.todayRequests}</p>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B]">Today's Requests</p>
            </div>
          </div>

          {/* Order Graph Section */}
          <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-[#172B4D]">Order Overview</h3>
                <p className="mt-1 text-xs sm:text-sm text-[#64748B]">Orders received and completed over time</p>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#64748B]">
                <Calendar className="size-3 sm:size-4" />
                <span>Last 30 days</span>
              </div>
            </div>

            {/* Simple Bar Graph */}
            <div className="mt-4 sm:mt-6 flex items-end gap-1 sm:gap-2 border-b border-[#DCE6EF] pb-3 sm:pb-4 overflow-x-auto">
              {Array.from({ length: 12 }).map((_, i) => {
                const height = Math.floor(Math.random() * 80) + 20;
                return (
                  <div key={i} className="flex-shrink-0 flex flex-col items-center gap-1 sm:gap-2 w-8 sm:w-auto">
                    <div
                      className="w-6 sm:w-full rounded-t-lg bg-[#55B7DC] transition-all hover:bg-[#4A9FC2]"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[10px] sm:text-xs text-[#64748B]">W{i + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Completion Stats */}
          <div className="rounded-xl sm:rounded-2xl border border-[#DCE6EF] bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <TrendingUp className="size-4 sm:size-5 text-[#16A36A]" />
              <h3 className="text-lg sm:text-xl font-semibold text-[#172B4D]">Completion Statistics</h3>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
              {/* Completion Rate */}
              <div className="rounded-xl bg-[#E8F4F8] p-4 sm:p-6">
                <p className="text-xs sm:text-sm font-semibold text-[#64748B]">Completion Rate</p>
                <p className="mt-2 text-3xl sm:text-4xl font-bold text-[#55B7DC]">{completionRate}%</p>
                <div className="mt-3 sm:mt-4 h-2 rounded-full bg-[#DCE6EF]">
                  <div
                    className="h-full rounded-full bg-[#55B7DC] transition-all"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
              </div>

              {/* Weekly Progress */}
              <div className="rounded-xl bg-[#FFF4E5] p-4 sm:p-6">
                <p className="text-xs sm:text-sm font-semibold text-[#64748B]">Professionals</p>
                <p className="mt-2 text-3xl sm:text-4xl font-bold text-[#E5A23B]">{stats.totalProfessionals}</p>
                <p className="mt-2 text-xs sm:text-sm text-[#64748B]">Verified professionals</p>
              </div>

              {/* Monthly Progress */}
              <div className="rounded-xl bg-[#E8F4F8] p-4 sm:p-6">
                <p className="text-xs sm:text-sm font-semibold text-[#64748B]">Customers</p>
                <p className="mt-2 text-3xl sm:text-4xl font-bold text-[#55B7DC]">{stats.totalCustomers}</p>
                <p className="mt-2 text-xs sm:text-sm text-[#64748B]">Registered customers</p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center text-[#64748B]">Failed to load statistics</div>
      )}
    </div>
  );
}
