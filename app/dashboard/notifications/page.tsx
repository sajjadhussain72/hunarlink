"use client";

import { useState, useEffect } from "react";
import { Bell, CheckCircle, Clock, AlertCircle, Info } from "lucide-react";
import { CustomerDashboardLayout } from "@/components/customer-dashboard";
import { authClient } from "@/lib/auth-client";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data: session } = await authClient.getSession();
        if (!session?.user) return;

        // TODO: Fetch from actual notifications API when available
        // For now, showing placeholder data
        setNotifications([
          {
            id: "1",
            title: "Service Request Confirmed",
            message: "Your service request for AC Repair has been confirmed. A professional will be assigned soon.",
            type: "SUCCESS",
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: "2",
            title: "Professional Assigned",
            message: "Ahmed Khan has been assigned to your service request. You will receive contact details shortly.",
            type: "INFO",
            read: false,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "SUCCESS":
        return <CheckCircle className="size-5 text-[#16A36A]" />;
      case "WARNING":
        return <AlertCircle className="size-5 text-[#E5A23B]" />;
      case "ERROR":
        return <AlertCircle className="size-5 text-[#DC5555]" />;
      default:
        return <Info className="size-5 text-[#55B7DC]" />;
    }
  };

  const getNotificationBg = (type: string) => {
    switch (type) {
      case "SUCCESS":
        return "bg-[#DCFCE7] border-[#16A36A]/20";
      case "WARNING":
        return "bg-[#FFF4E5] border-[#E5A23B]/20";
      case "ERROR":
        return "bg-[#FEF2F2] border-[#DC5555]/20";
      default:
        return "bg-[#E8F4F8] border-[#55B7DC]/20";
    }
  };

  if (loading) {
    return (
      <CustomerDashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-[#64748B]">Loading notifications...</div>
        </div>
      </CustomerDashboardLayout>
    );
  }

  return (
    <CustomerDashboardLayout>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#55B7DC]">
            Notifications
          </p>
          <h1 className="mt-2 text-4xl font-bold text-[#172B4D]">My Notifications</h1>
          <p className="mt-3 text-[#64748B]">
            Stay updated on your service requests and appointments
          </p>
        </div>

        {notifications.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DCE6EF] bg-white p-12 text-center">
            <Bell className="mx-auto size-16 text-[#64748B]" />
            <h2 className="mt-4 text-xl font-semibold text-[#172B4D]">
              No notifications yet
            </h2>
            <p className="mt-2 text-[#64748B]">
              You'll receive notifications about your service requests here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`rounded-2xl border p-6 ${getNotificationBg(notification.type)} ${
                  !notification.read ? "border-l-4" : ""
                }`}
              >
                <div className="flex gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-[#172B4D]">
                          {notification.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#64748B]">
                          {notification.message}
                        </p>
                      </div>
                      {!notification.read && (
                        <span className="flex size-2 shrink-0 rounded-full bg-[#55B7DC]" />
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-[#64748B]">
                      <Clock className="size-3" />
                      <span>
                        {new Date(notification.createdAt).toLocaleDateString()} at{" "}
                        {new Date(notification.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerDashboardLayout>
  );
}
