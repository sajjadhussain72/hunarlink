"use client";

import { useState, useEffect } from "react";
import { Bell, Lock, Globe, CreditCard, LogOut } from "lucide-react";
import { CustomerDashboardLayout } from "@/components/customer-dashboard";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: session } = await authClient.getSession();
        if (session?.user) {
          setUser(session.user);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <CustomerDashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-[#64748B]">Loading settings...</div>
        </div>
      </CustomerDashboardLayout>
    );
  }

  return (
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#55B7DC]">
            Settings
          </p>
          <h1 className="mt-2 text-4xl font-bold text-[#172B4D]">Account Settings</h1>
          <p className="mt-3 text-[#64748B]">
            Manage your account preferences and security
          </p>
        </div>

        <div className="space-y-6">
          {/* Notifications */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="size-5 text-[#55B7DC]" />
              <h2 className="text-lg font-semibold text-[#172B4D]">Notifications</h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-[#64748B]">Email notifications</span>
                <input type="checkbox" defaultChecked className="size-4 accent-[#55B7DC]" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-[#64748B]">SMS notifications</span>
                <input type="checkbox" className="size-4 accent-[#55B7DC]" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-[#64748B]">Push notifications</span>
                <input type="checkbox" defaultChecked className="size-4 accent-[#55B7DC]" />
              </label>
            </div>
          </div>

          {/* Security */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-6">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="size-5 text-[#55B7DC]" />
              <h2 className="text-lg font-semibold text-[#172B4D]">Security</h2>
            </div>
            <div className="space-y-3">
              <button className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-left text-sm font-medium text-[#172B4D] hover:bg-[#F5F9FC]">
                Change password
              </button>
              <button className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-left text-sm font-medium text-[#172B4D] hover:bg-[#F5F9FC]">
                Enable two-factor authentication
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-6">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="size-5 text-[#55B7DC]" />
              <h2 className="text-lg font-semibold text-[#172B4D]">Language & Region</h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-[#64748B] mb-2">Language</label>
                <select className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] focus:border-[#55B7DC] focus:outline-none">
                  <option>English</option>
                  <option>Urdu</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-[#64748B] mb-2">Timezone</label>
                <select className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] focus:border-[#55B7DC] focus:outline-none">
                  <option>Pakistan Standard Time (PKT)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="size-5 text-[#55B7DC]" />
              <h2 className="text-lg font-semibold text-[#172B4D]">Payment Methods</h2>
            </div>
            <p className="text-sm text-[#64748B] mb-4">
              No payment methods added yet.
            </p>
            <button className="rounded-lg bg-[#55B7DC] px-4 py-3 text-sm font-semibold text-white hover:bg-[#4A9FC2]">
              Add Payment Method
            </button>
          </div>

          {/* Danger Zone */}
          <div className="rounded-3xl border border-[#DC5555]/20 bg-[#FEF2F2] p-6">
            <h2 className="text-lg font-semibold text-[#DC5555] mb-4">Danger Zone</h2>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-[#DC5555] px-4 py-3 text-sm font-semibold text-[#DC5555] hover:bg-[#DC5555] hover:text-white"
            >
              <LogOut className="size-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </CustomerDashboardLayout>
  );
}
