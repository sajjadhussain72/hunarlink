"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, BriefcaseBusiness, User } from "lucide-react";

interface MobileBottomNavProps {
  role?: "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "STAFF" | "SUPER_ADMIN";
}

export default function MobileBottomNav({ role }: MobileBottomNavProps) {
  const pathname = usePathname();

  const getNavItems = () => {
    switch (role) {
      case "CUSTOMER":
        return [
          { href: "/", icon: Home, label: "Home" },
          { href: "/professionals", icon: BriefcaseBusiness, label: "Pros" },
          { href: "/book-service", icon: BriefcaseBusiness, label: "Book" },
          { href: "/dashboard", icon: User, label: "Dashboard" },
        ];
      case "PROFESSIONAL":
        return [
          { href: "/", icon: Home, label: "Home" },
          { href: "/professional/dashboard", icon: BriefcaseBusiness, label: "Dashboard" },
          { href: "/professional/jobs", icon: BriefcaseBusiness, label: "Jobs" },
          { href: "/professional/profile", icon: User, label: "Profile" },
        ];
      case "ADMIN":
      case "STAFF":
      case "SUPER_ADMIN":
        return [
          { href: "/admin", icon: Home, label: "Dashboard" },
          { href: "/admin/service-requests", icon: BriefcaseBusiness, label: "Requests" },
          { href: "/admin/professionals", icon: User, label: "Pros" },
          { href: "/admin/customers", icon: User, label: "Customers" },
        ];
      default:
        return [
          { href: "/", icon: Home, label: "Home" },
          { href: "/professionals", icon: BriefcaseBusiness, label: "Pros" },
          { href: "/book-service", icon: BriefcaseBusiness, label: "Book" },
          { href: "/sign-in", icon: User, label: "Login" },
        ];
    }
  };

  const navItems = getNavItems();

  // Don't show on sign-in/sign-up pages or if no role
  if (pathname?.includes("/sign-") || pathname?.includes("/auth/") || !role) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#DCE6EF] lg:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? "text-[#55B7DC] bg-[#E8F4F8]"
                  : "text-[#64748B] hover:text-[#55B7DC]"
              }`}
            >
              <Icon className="size-5" aria-hidden="true" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
