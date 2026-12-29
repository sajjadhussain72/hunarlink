
"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") || "CUSTOMER";

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the current session after OAuth callback
        const { data: session } = await authClient.getSession();

        if (session?.user) {
          const userRole = (session.user as any).role;
          let redirectPath = "/dashboard";

          // If the user selected a specific role during sign-in, set it
          if (roleParam && roleParam !== userRole) {
            try {
              await fetch("/api/auth/set-role", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ role: roleParam }),
              });
            } catch (error) {
              console.error("Failed to set role:", error);
            }
          }

          // Redirect based on the role
          if (roleParam === "PROFESSIONAL") {
            redirectPath = "/professional/register";
          } else if (userRole === "PROFESSIONAL") {
            try {
              const profileCheck = await fetch(
                "/api/user/professional-status"
              );
              const profileData = await profileCheck.json();

              if (
                !profileData.hasProfile ||
                profileData.verificationStatus !== "VERIFIED"
              ) {
                redirectPath = "/professional/register";
              } else {
                redirectPath = "/professional/dashboard";
              }
            } catch {
              redirectPath = "/professional/register";
            }
          } else if (
            userRole === "STAFF" ||
            userRole === "ADMIN" ||
            userRole === "SUPER_ADMIN"
          ) {
            redirectPath = "/admin";
          }

          router.push(redirectPath);
        } else {
          // No session - redirect to sign in
          router.push("/sign-in");
        }
      } catch (error) {
        console.error("Auth callback error:", error);
        router.push("/sign-in?error=oauth_failed");
      }
    };

    handleCallback();
  }, [router, roleParam]);

  return (
    <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block size-8 animate-spin rounded-full border-4 border-[#55B7DC] border-t-transparent"></div>
        <p className="mt-4 text-[#64748B]">Signing you in...</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block size-8 animate-spin rounded-full border-4 border-[#55B7DC] border-t-transparent"></div>
            <p className="mt-4 text-[#64748B]">
              Signing you in...
            </p>
          </div>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
