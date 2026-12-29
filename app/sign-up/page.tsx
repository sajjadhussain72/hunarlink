import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12" suppressHydrationWarning>
      <section className="w-full max-w-md rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold text-[#55B7DC]">HunarLink</p>
        <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Join your local services marketplace.
        </p>
        <div className="mt-8">
          <Suspense fallback={<div className="text-sm text-[#64748B]">Loading...</div>}>
            <AuthForm mode="sign-up" />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already registered?{" "}
          <Link className="font-semibold text-[#55B7DC] hover:text-[#0EA5C6]" href="/sign-in">
            Sign in
          </Link>
        </p>
        <div className="mt-4 text-center text-sm text-[#64748B]">
          Want to sign up with Google?{" "}
          <Link
            href="/select-account-type"
            className="font-semibold text-[#55B7DC] hover:text-[#0EA5C6]"
          >
            Choose your account type
          </Link>
        </div>
      </section>
    </main>
  );
}
