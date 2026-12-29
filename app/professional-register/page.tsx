"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function ProfessionalRegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    profession: "",
    bio: "",
    experienceYears: "",
  });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setPending(false);
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      setPending(false);
      return;
    }

    try {
      // 1. Create user account
      const signUpResult = await authClient.signUp.email({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      if (signUpResult.error) {
        setError(signUpResult.error.message || "Failed to create account");
        setPending(false);
        return;
      }

      // 2. Create professional profile
      const profileResponse = await fetch("/api/professional/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formData.phone,
          profession: formData.profession,
          bio: formData.bio,
          experienceYears: parseInt(formData.experienceYears) || 0,
        }),
      });

      if (!profileResponse.ok) {
        const profileError = await profileResponse.json();
        setError(profileError.error || "Failed to create professional profile");
        setPending(false);
        return;
      }

      router.push("/professional/pending");
      router.refresh();
    } catch {
      setError("An error occurred. Please try again.");
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9FC] px-5 py-12">
      <section className="w-full max-w-2xl rounded-2xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold text-[#55B7DC]">HunarLink</p>
        <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">
          Register as a Professional
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Join our network of skilled professionals in Gilgit-Baltistan. Your
          application will be reviewed by our team before approval.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
              Full name
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
              Email
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
              Password
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
              Confirm password
              <input
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
              />
            </label>
          </div>

          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            Phone (optional)
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            Profession
            <input
              type="text"
              required
              value={formData.profession}
              onChange={(e) =>
                setFormData({ ...formData, profession: e.target.value })
              }
              placeholder="e.g., Electrician, Plumber, Carpenter"
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            Years of experience
            <input
              type="number"
              required
              min="0"
              value={formData.experienceYears}
              onChange={(e) =>
                setFormData({ ...formData, experienceYears: e.target.value })
              }
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-[#172B4D]">
            Bio
            <textarea
              value={formData.bio}
              onChange={(e) =>
                setFormData({ ...formData, bio: e.target.value })
              }
              rows={4}
              placeholder="Tell us about your skills and experience..."
              className="rounded-lg border border-[#DCE6EF] px-3 py-2.5 font-normal focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            disabled={pending}
            className="rounded-lg bg-[#172B4D] px-4 py-3 font-bold text-white disabled:opacity-60 transition-colors"
          >
            {pending ? "Creating account…" : "Submit application"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{" "}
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
