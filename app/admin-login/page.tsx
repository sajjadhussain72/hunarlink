import Link from "next/link";
import { AdminLoginForm } from "@/components/admin-login-form";

export const metadata = {
  title: "Admin Login | HunarLink",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12"
      suppressHydrationWarning
    >
      <section className="w-full max-w-md rounded-3xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
        <Link href="/" className="text-sm font-semibold text-[#55B7DC] hover:text-[#0EA5C6]">
          HunarLink
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-[#172B4D]">Admin Login</h1>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">
          Sign in with an authorized Admin account to access the private
          operations CRM.
        </p>
        <div className="mt-8">
          <AdminLoginForm />
        </div>
        <Link
          href="/"
          className="mt-6 block text-center text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
        >
          Return to website
        </Link>
      </section>
    </main>
  );
}
