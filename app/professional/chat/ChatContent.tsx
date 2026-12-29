"use client";

import { useState } from "react";
import { SupportChat } from "@/components/support-chat";
import ProfessionalSidebar from "../components/ProfessionalSidebar";
import { usePathname } from "next/navigation";

interface ChatContentProps {
  user: any;
  workerProf: any;
  isVerified: boolean;
}

export default function ChatContent({
  user,
  workerProf,
  isVerified,
}: ChatContentProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();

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
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#153443]">Chat with HunarLink</h1>
            <p className="mt-2 text-[#64748B]">
              Get support and communicate with the HunarLink team
            </p>
          </div>

          {/* Chat Section */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
            <SupportChat />
          </div>
        </div>
      </main>
    </div>
  );
}
