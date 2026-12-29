"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function CustomerResetPasswordPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [isValidToken, setIsValidToken] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get("token");
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setIsValidToken(false);
      setError("Invalid reset link. Please request a new password reset.");
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setPending(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setPending(false);
      return;
    }

    try {
      const response = await fetch("/api/customer/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setPassword("");
        setConfirmPassword("");
      } else {
        setError(data.error || "Failed to reset password");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (!isValidToken) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
        <section className="w-full max-w-md rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold text-[#55B7DC]">HunarLink</p>
          <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">Invalid Reset Link</h1>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <Link
            href="/customer/forgot-password"
            className="mt-6 inline-block rounded-lg bg-[#172B4D] px-4 py-3 font-bold text-white transition-colors"
          >
            Request new reset link
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold text-[#55B7DC]">HunarLink</p>
        <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">Set new password</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Enter your new password below. Make sure it's at least 8 characters.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            New password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              placeholder="••••••••"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            Confirm password
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              placeholder="••••••••"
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
            disabled={pending || !!message}
            className="rounded-lg bg-[#172B4D] px-4 py-3 font-bold text-white disabled:opacity-60 transition-colors"
          >
            {pending ? "Resetting…" : "Reset password"}
          </button>
        </form>

        {message && (
          <p className="mt-6 text-center text-sm text-[#64748B]">
            <Link
              className="font-semibold text-[#55B7DC] hover:text-[#0EA5C6]"
              href="/sign-in"
            >
              Sign in with your new password
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
