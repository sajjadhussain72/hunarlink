"use client";

import Link from "next/link";
import { useState } from "react";

export default function CustomerForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/customer/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setEmail("");
      } else {
        setError(data.error || "Failed to request password reset");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold text-[#55B7DC]">HunarLink</p>
        <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">Reset your password</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Enter your email address and we'll send you a link to reset your password.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              placeholder="you@example.com"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            disabled={pending}
            className="rounded-lg bg-[#172B4D] px-4 py-3 font-bold text-white disabled:opacity-60 transition-colors"
          >
            {pending ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Remember your password?{" "}
          <Link
            className="font-semibold text-[#55B7DC] hover:text-[#0EA5C6]"
            href="/sign-in"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
