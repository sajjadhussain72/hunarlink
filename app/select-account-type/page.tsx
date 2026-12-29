"use client";

import Link from "next/link";
import { UserRound, Briefcase, ArrowRight } from "lucide-react";

export default function SelectAccountTypePage() {
  return (
    <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-[#172B4D] mb-3">
            How would you like to use HunarLink?
          </h1>
          <p className="text-[#64748B] text-lg">
            Choose your account type to continue with Google authentication
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Customer Option */}
          <Link
            href="/sign-in?role=CUSTOMER"
            className="group relative overflow-hidden rounded-3xl border-2 border-[#DCE6EF] bg-white p-8 transition-all hover:border-[#55B7DC] hover:shadow-xl"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-[#E8F4F8] text-[#55B7DC] mb-6 transition-all group-hover:bg-[#55B7DC] group-hover:text-white">
                <UserRound className="size-8" />
              </div>
              <h2 className="text-2xl font-bold text-[#172B4D] mb-2">
                Continue as Customer
              </h2>
              <p className="text-[#64748B] mb-6">
                Hire professionals, post jobs, or request services for your needs
              </p>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#55B7DC] group-hover:underline">
                Continue
                <ArrowRight className="size-4" />
              </div>
            </div>
          </Link>

          {/* Professional Option */}
          <Link
            href="/sign-in?role=PROFESSIONAL"
            className="group relative overflow-hidden rounded-3xl border-2 border-[#DCE6EF] bg-white p-8 transition-all hover:border-[#55B7DC] hover:shadow-xl"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-[#E8F4F8] text-[#55B7DC] mb-6 transition-all group-hover:bg-[#55B7DC] group-hover:text-white">
                <Briefcase className="size-8" />
              </div>
              <h2 className="text-2xl font-bold text-[#172B4D] mb-2">
                Join as Professional
              </h2>
              <p className="text-[#64748B] mb-6">
                Offer your services and connect with customers looking for help
              </p>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#55B7DC] group-hover:underline">
                Continue
                <ArrowRight className="size-4" />
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm text-[#64748B] hover:text-[#55B7DC]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
