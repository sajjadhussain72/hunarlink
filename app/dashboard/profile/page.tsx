"use client";

import { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Calendar, Edit } from "lucide-react";
import { CustomerDashboardLayout } from "@/components/customer-dashboard";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <CustomerDashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-[#64748B]">Loading profile...</div>
        </div>
      </CustomerDashboardLayout>
    );
  }

  return (
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#55B7DC]">
            Profile
          </p>
          <h1 className="mt-2 text-4xl font-bold text-[#172B4D]">My Profile</h1>
          <p className="mt-3 text-[#64748B]">
            View and manage your account information
          </p>
        </div>

        <div className="rounded-3xl border border-[#DCE6EF] bg-white p-8">
          <div className="flex items-start gap-6 mb-8">
            <div className="flex size-20 items-center justify-center rounded-full bg-[#E8F4F8] text-[#55B7DC] text-2xl font-bold">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-[#172B4D]">{user?.name || "User"}</h2>
              <p className="text-[#64748B]">{user?.email}</p>
            </div>
            <button className="flex items-center gap-2 rounded-lg border border-[#DCE6EF] px-4 py-2 text-sm font-semibold text-[#64748B] hover:bg-[#F5F9FC]">
              <Edit className="size-4" />
              Edit Profile
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="font-semibold text-[#172B4D]">Personal Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <User className="size-5 text-[#55B7DC]" />
                  <div>
                    <p className="text-[#64748B]">Name</p>
                    <p className="font-medium text-[#172B4D]">{user?.name || "Not set"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="size-5 text-[#55B7DC]" />
                  <div>
                    <p className="text-[#64748B]">Email</p>
                    <p className="font-medium text-[#172B4D]">{user?.email || "Not set"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="size-5 text-[#55B7DC]" />
                  <div>
                    <p className="text-[#64748B]">Phone</p>
                    <p className="font-medium text-[#172B4D]">{user?.phone || "Not set"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-[#172B4D]">Account Details</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="size-5 text-[#55B7DC]" />
                  <div>
                    <p className="text-[#64748B]">Member Since</p>
                    <p className="font-medium text-[#172B4D]">
                      {user?.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "Not available"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <User className="size-5 text-[#55B7DC]" />
                  <div>
                    <p className="text-[#64748B]">Role</p>
                    <p className="font-medium text-[#172B4D]">{user?.role || "Customer"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-[#DCE6EF]">
            <p className="text-sm text-[#64748B]">
              To update your profile information, please contact the HunarLink support team.
            </p>
          </div>
        </div>
      </div>
    </CustomerDashboardLayout>
  );
}
