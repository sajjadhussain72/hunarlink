"use client";

import Link from "next/link";
import { User, LogOut, LayoutDashboard, BriefcaseBusiness, FolderOpen, MessageSquare, X } from "lucide-react";

interface ProfessionalSidebarProps {
  user: any;
  workerProf: any;
  isVerified: boolean;
  currentPath: string;
  isOpen: boolean;
  onToggle: () => void;
}

export default function ProfessionalSidebar({ user, workerProf, isVerified, currentPath, isOpen, onToggle }: ProfessionalSidebarProps) {
  const navItems = [
    { href: "/professional/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/professional/assignments", icon: BriefcaseBusiness, label: "Assignments" },
    ...(isVerified ? [{ href: "/professional/portfolio", icon: FolderOpen, label: "Portfolio" }] : []),
    { href: "/professional/profile", icon: User, label: "Profile" },
    { href: "/professional/chat", icon: MessageSquare, label: "Chat" },
  ];

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-[#153443] text-white hover:bg-[#1a4255] transition"
      >
        {isOpen ? <X className="size-6" /> : <LayoutDashboard className="size-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-[#153443] text-white flex flex-col z-50 transition-all duration-300 ${
          isOpen ? "w-72" : "w-0 overflow-hidden"
        }`}
      >
        {/* Profile Section */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#55B7DC] text-white">
              <User className="size-6" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{user.name || "Professional"}</p>
              <p className="text-xs text-white/60 truncate">{user.email}</p>
            </div>
          </div>
          {workerProf && (
            <p className="mt-2 text-sm text-white/70">{workerProf.profession}</p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                  isActive
                    ? "bg-white/10 text-white font-medium"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="flex items-center gap-3 w-full rounded-lg px-4 py-3 text-white/70 hover:bg-red-500/20 hover:text-red-400 transition"
            >
              <LogOut className="size-5" />
              <span>Logout</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
