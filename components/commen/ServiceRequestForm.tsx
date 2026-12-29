"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export default function ServiceRequestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category");

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    categoryId: "",
    title: "",
    description: "",
    urgency: "NORMAL",
    address: "",
    preferredDate: "",
    preferredTime: "",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/services?active=true");
        const data = await response.json();
        setCategories(data.categories || []);

        // Pre-select category if provided in URL
        if (categorySlug && data.categories) {
          const category = data.categories.find((c: ServiceCategory) => c.slug === categorySlug);
          if (category) {
            setFormData((prev) => ({ ...prev, categoryId: category.id, title: category.name }));
          }
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, [categorySlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const { data: session } = await authClient.getSession();
      
      if (!session?.user) {
        router.push("/sign-in");
        return;
      }

      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit request");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard/service-requests");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-[#55B7DC] bg-[#F0F9FF] p-8 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-[#55B7DC] mx-auto">
          <svg className="size-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-[#172B4D] mb-2">Request Submitted Successfully!</h3>
        <p className="text-[#64748B]">Redirecting to your service requests...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-[#DC5555] bg-[#FEF2F2] p-4 text-sm text-[#DC5555]">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-[#172B4D] mb-2">
          Service Category *
        </label>
        <select
          value={formData.categoryId}
          onChange={(e) => setFormData({ ...formData, categoryId: e.target.value, title: categories.find(c => c.id === e.target.value)?.name || "" })}
          required
          className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
        >
          <option value="">Select a service</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#172B4D] mb-2">
          Service Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
          placeholder="e.g., AC Repair, Plumbing Fix"
          className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] placeholder:text-[#64748B] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#172B4D] mb-2">
          Problem Description *
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
          rows={4}
          placeholder="Describe the issue or work needed in detail..."
          className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] placeholder:text-[#64748B] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20 resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#172B4D] mb-2">
          Urgency
        </label>
        <select
          value={formData.urgency}
          onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
          className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
        >
          <option value="NORMAL">Normal</option>
          <option value="HIGH">High Priority</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#172B4D] mb-2">
          Service Address *
        </label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          required
          placeholder="Enter your complete address"
          className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] placeholder:text-[#64748B] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#172B4D] mb-2">
            Preferred Date
          </label>
          <input
            type="date"
            value={formData.preferredDate}
            onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
            className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#172B4D] mb-2">
            Preferred Time
          </label>
          <input
            type="time"
            value={formData.preferredTime}
            onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
            className="w-full rounded-lg border border-[#DCE6EF] px-4 py-3 text-sm text-[#172B4D] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[#55B7DC] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4A9FC2] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Submitting..." : "Submit Service Request"}
      </button>
    </form>
  );
}
