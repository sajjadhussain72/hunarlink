import Link from 'next/link'
import { LayoutDashboard, ClipboardList, MessageCircle, Users, UserRoundCog, LifeBuoy, MapPinned } from 'lucide-react'
import { AdminLogout } from '@/components/admin-logout'
import MobileBottomNav from '@/components/MobileBottomNav'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const links = [
    ['/admin', 'Overview', LayoutDashboard],
    ['/admin/service-requests', 'Service requests', ClipboardList],
    ['/admin/conversations', 'Client messages', MessageCircle],
    ['/admin/customers', 'Customers', Users],
    ['/admin/professionals', 'Professionals', UserRoundCog],
    ['/admin/support', 'Support tickets', LifeBuoy],
    ['/admin/locations', 'Locations', MapPinned],
    ['/admin/our-work', 'Our Work', ClipboardList]
  ] as const

  return (
    <div className="min-h-screen bg-[#F5F9FC] text-[#172B4D]" suppressHydrationWarning>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 hidden w-72 border-r border-[#DCE6EF] bg-white p-6 lg:block">
        <Link href="/admin" className="block border-b border-[#DCE6EF] pb-6">
          <span className="flex items-center gap-2.5 text-xl font-bold text-[#172B4D]">
            <span className="grid size-9 place-items-center rounded-xl bg-[#55B7DC] text-sm font-bold text-white">
              H
            </span>
            HunarLink
          </span>
          <span className="mt-2 block text-xs font-semibold text-[#64748B]">
            Admin operations console
          </span>
        </Link>
        <nav className="mt-6 space-y-1" aria-label="Admin navigation">
          {links.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#64748B] transition-colors hover:bg-[#F5F9FC] hover:text-[#55B7DC]"
            >
              <Icon className="size-4 transition-colors group-hover:text-[#55B7DC]" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-4">
          <p className="text-xs font-semibold text-[#64748B]">Need a hand?</p>
          <p className="mt-1 text-sm font-semibold text-[#172B4D]">Open support tickets</p>
          <Link
            href="/admin/support"
            className="mt-3 inline-block text-xs font-bold text-[#55B7DC] hover:text-[#4A9FC2]"
          >
            Go to support →
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-[#DCE6EF] bg-white/95 px-4 py-4 backdrop-blur md:px-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#55B7DC]">
                HunarLink admin
              </p>
              <h1 className="mt-1 text-lg font-bold md:text-xl text-[#172B4D]">
                Service operations
              </h1>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <span className="hidden rounded-full bg-[#E8F4F8] px-3 py-1.5 text-xs font-semibold text-[#0EA5C6] sm:inline-flex">
                System online
              </span>
              <Link
                href="/"
                className="hidden text-sm font-semibold text-[#64748B] hover:text-[#55B7DC] md:inline"
              >
                View website
              </Link>
              <AdminLogout />
            </div>
          </div>
        </header>

        {/* Mobile Navigation */}
        <nav
          className="flex gap-2 overflow-x-auto border-b border-[#DCE6EF] bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile admin navigation"
        >
          {links.slice(0, 6).map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#DCE6EF] px-3 py-2 text-xs font-semibold text-[#64748B] hover:border-[#55B7DC] hover:text-[#55B7DC]"
            >
              <Icon className="size-3.5" />
              {label}
            </Link>
          ))}
        </nav>

        <main className="mx-auto max-w-7xl p-4 md:p-8 pb-20 md:pb-8">{children}</main>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <MobileBottomNav role="ADMIN" />
    </div>
  )
}
