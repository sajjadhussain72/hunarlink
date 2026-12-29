"use client";

import Link from "next/link";
import {
  Menu,
  Phone,
  Wrench,
  X,
  BriefcaseBusiness,
  LogOut,
} from "lucide-react";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/commen";
import CompactSearchBar from "@/components/commen/CompactSearchBar";
import ServicesDropdown from "@/components/commen/ServicesDropdown";

export default function Header() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [showCompactSearch, setShowCompactSearch] = useState(false);
  const [professionalStatus, setProfessionalStatus] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    // Don't block initial render - load auth asynchronously
    Promise.resolve().then(async () => {
      const { data } = await authClient.getSession();
      if (isMounted) {
        setUser(data?.user || null);
        setLoading(false);

        // Fetch professional status if user exists
        if (data?.user) {
          try {
            const response = await fetch("/api/user/professional-status");
            const statusData = await response.json();
            if (isMounted) {
              setProfessionalStatus(statusData.status);
            }
          } catch (error) {
            console.error("Failed to fetch professional status:", error);
          }
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 10);
      // Show compact search when scrolled past hero section (approximately 600px)
      setShowCompactSearch(scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCompactSearch = (query: string, location: string) => {
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (location) params.set("location", location);
    router.push(`/professionals?${params.toString()}`);
  };

  const isProfessional = user?.role === "PROFESSIONAL";
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const isCustomer = user?.role === "CUSTOMER";
  const isApprovedProfessional = isProfessional || professionalStatus === "VERIFIED";

  const handleLogout = async () => {
    await authClient.signOut();
    setUser(null);
    window.location.href = "/";
  };

  const getRoleBadgeColor = () => {
    if (isAdmin) return "bg-[#455575] text-white";
    if (isApprovedProfessional) return "bg-[#55B7DC] text-white";
    return "bg-[#64748B] text-white";
  };

  const getRoleLabel = () => {
    if (isAdmin) return "Admin";
    if (isApprovedProfessional) return "Pro";
    if (isCustomer) return "Guest";
    return user?.role || "User";
  };

  return (
    <header
      suppressHydrationWarning
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#DCE6EF]/80 bg-white/95 backdrop-blur shadow-sm"
          : "border-b border-transparent bg-[#F5F9FC]/95 backdrop-blur"
      }`}
    >
      {/* Compact Search Bar - shown when scrolled past hero (desktop only) */}
      {showCompactSearch && (
        <div className="block border-b border-[#DCE6EF] bg-[#F5F9FC] py-3 transition-all duration-300" suppressHydrationWarning>
          <div className="mx-auto max-w-7xl px-5" suppressHydrationWarning>
            <CompactSearchBar onSearch={handleCompactSearch} />
          </div>
        </div>
      )}

      {/* Normal Navigation Header */}
      <div
        className={`lg:mx-10 flex h-[70px] max-w-full items-center justify-between px-4 sm:px-5 transition-all duration-300 ${
          showCompactSearch ? "hidden" : "flex"
        }`}
        suppressHydrationWarning
      >
        <Link
          href="/"
          className="flex items-center gap-2"
          aria-label="HunarLink home"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#55B7DC] text-white shadow-lg sm:size-10">
            <Wrench aria-hidden="true" className="size-4 sm:size-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#172B4D] sm:text-xl">
            Hunar<span className="text-[#55B7DC]">Link</span>
          </span>
        </Link>

        <div
          className="hidden items-center gap-3 md:flex"
          suppressHydrationWarning
        > 
           <div
                className="flex items-center gap-3 px-3 py-1.5"
                suppressHydrationWarning
              >
                <ServicesDropdown />
                <Link
                  href="/mission"
                  className="transition hover:text-[#55B7DC] mx-1 items-center gap-8 text-sm font-semibold text-[#64748B] md:flex hover:border-b-4 hover:border-[#676d73] pb-1"
                >
                  Our mission
                </Link>
              </div>
          {loading ? (
            <span className="text-sm text-[#64748B]">Loading...</span>
          ) : user ? (
            <>
              {isApprovedProfessional && (
                <Link
                  href="/professional/dashboard"
                  className="flex items-center gap-2 rounded-lg bg-[#55B7DC] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4A9FC2]"
                >
                  <BriefcaseBusiness className="size-4" />
                  Dashboard
                </Link>
              )}
              {/* {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2 rounded-lg bg-[#455575] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A4660]"
                >
                  Admin
                </Link>
              )} */}
              {/* {isCustomer && (
                <Link
                  href="/dashboard"
                  className="px-3 py-2 text-sm font-semibold transition hover:text-[#55B7DC]"
                >
                  Dashboard
                </Link>
              )} */}
           
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px]  font-semibold text-[#DC5555] transition bg-[#f5f6f6] hover:bg-[#DC5555] hover:text-white"
              >
                <LogOut className="size-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="px-3 py-2 text-[14px] font-[700] text-[#1f2022] transition font-semibold hover:text-[#55B7DC]"
              >
                Log in
              </Link>
              <Link
                href="/professional/register"
                className="rounded-full bg-[#55B7DC] px-4 py-2.5  text-[12px] font-[700]  text-white transition hover:bg-[#4A9FC2]"
              >
                Join as a pro
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 transition hover:bg-gray-100 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          className="flex flex-col gap-3 border-t border-[#DCE6EF] bg-white px-4 py-4 text-sm font-semibold md:hidden"
          aria-label="Mobile navigation"
          suppressHydrationWarning
        >
          <Link
            href="/mission"
            onClick={() => setMenuOpen(false)}
            className="px-3 py-3 text-[#64748B] hover:text-[#55B7DC] transition-colors"
          >
            Our mission
          </Link>
          <div className="px-3 py-3">
            <ServicesDropdown />
          </div>

          {loading ? (
            <span className="px-3 py-3 text-[#64748B]">Loading...</span>
          ) : user ? (
            <>
              {isApprovedProfessional && (
                <Link
                  href="/professional/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-[#55B7DC] px-4 py-3 text-white"
                >
                  <BriefcaseBusiness className="size-4" />
                  Professional Dashboard
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-[#455575] px-4 py-3 text-white"
                >
                  Admin Dashboard
                </Link>
              )}
              {isCustomer && (
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-3 text-[#64748B] hover:text-[#55B7DC] transition-colors"
                >
                  Dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-[#DC5555] px-4 py-3 text-sm font-semibold text-[#DC5555]"
              >
                <LogOut className="size-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-3 text-[#64748B] hover:text-[#55B7DC] transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/professional/register"
                onClick={() => setMenuOpen(false)}
                className="mx-3 rounded-full bg-[#55B7DC] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#4A9FC2]"
              >
                Join as a pro
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
