"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, MapPin, DollarSign, Calendar, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { createJobRequest, requireCustomerForJob } from "@/app/actions/job-requests";
import { getCustomerLocations } from "@/app/actions/locations";
import { authClient } from "@/lib/auth-client";

export default function PostJobPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  // Form state
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    categoryId: string;
    requiredSkills: string;
    location: string;
    districtId: string;
    cityTownId: string;
    areaId: string;
    budgetType: "FIXED" | "NEGOTIABLE";
    budgetMin: string;
    budgetMax: string;
    pricingType: "HOURLY" | "DAILY" | "WEEKLY" | "MONTHLY" | "FIXED_CONTRACT";
    professionalsRequired: number;
    experienceRequired: string;
    preferredStartDate: string;
    expectedCompletionDate: string;
    additionalInstructions: string;
  }>({
    title: "",
    description: "",
    categoryId: "",
    requiredSkills: "",
    location: "",
    districtId: "",
    cityTownId: "",
    areaId: "",
    budgetType: "FIXED",
    budgetMin: "",
    budgetMax: "",
    pricingType: "FIXED_CONTRACT",
    professionalsRequired: 1,
    experienceRequired: "",
    preferredStartDate: "",
    expectedCompletionDate: "",
    additionalInstructions: "",
  });

  useEffect(() => {
    setMounted(true);
    async function loadData() {
      try {
        const { data } = await authClient.getSession();
        if (!data?.user) {
          window.location.href = "/sign-in?next=/post-job";
          return;
        }

        // Fetch categories
        const categoriesRes = await fetch("/api/services");
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData.categories || []);
        }

        // Fetch locations
        const locationsData = await getCustomerLocations();
        if (locationsData) {
          setLocations(locationsData);
        }

        setLoading(false);
      } catch (err) {
        console.error("Failed to load data:", err);
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.name === "professionalsRequired" 
      ? parseInt(e.target.value) || 1 
      : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const result = await createJobRequest({
        ...formData,
        budgetMin: formData.budgetMin ? Number(formData.budgetMin) : 0,
        budgetMax: formData.budgetMax ? Number(formData.budgetMax) : 0,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
      });

      if (!result.ok) {
        setError(result.message || "Failed to post job");
      } else {
        setMessage("Job posted successfully!");
        setTimeout(() => {
          router.push("/dashboard/jobs");
        }, 1500);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-[#64748B]">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-5 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
          >
            <ArrowLeft className="size-4" />
            Back
          </button>
          <h1 className="mt-4 text-3xl font-bold text-[#153443]">Post a Job</h1>
          <p className="mt-2 text-[#64748B]">
            Describe your project and connect with verified professionals
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#153443]">
              <BriefcaseBusiness className="size-5 text-[#55B7DC]" />
              Basic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Job Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Kitchen Renovation in Gilgit"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Job Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  placeholder="Describe your project in detail..."
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC] resize-none"
                />
              </div>
              {/* <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Job Category *
                </label>
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div> */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Required Skills *
                </label>
                <input
                  type="text"
                  name="requiredSkills"
                  value={formData.requiredSkills}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Electrical wiring, Plumbing, Painting"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#153443]">
              <MapPin className="size-5 text-[#55B7DC]" />
              Location
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Exact Work Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  placeholder="Full address of the work location"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Select Location (Optional)
                </label>
                <select
                  name="areaId"
                  value={formData.areaId}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                >
                  <option value="">Select from available locations</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.region} - {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Budget */}
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#153443]">
              <DollarSign className="size-5 text-[#55B7DC]" />
              Budget and Pricing
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Budget Type *
                </label>
                <select
                  name="budgetType"
                  value={formData.budgetType}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                >
                  <option value="FIXED">Fixed Budget</option>
                  <option value="NEGOTIABLE">Negotiable</option>
                </select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#153443]">
                    Minimum Budget (PKR)
                  </label>
                  <input
                    type="number"
                    name="budgetMin"
                    value={formData.budgetMin}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="e.g., 10000"
                    className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#153443]">
                    Maximum Budget (PKR)
                  </label>
                  <input
                    type="number"
                    name="budgetMax"
                    value={formData.budgetMax}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="e.g., 50000"
                    className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Preferred Pricing Type *
                </label>
                <select
                  name="pricingType"
                  value={formData.pricingType}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                >
                  <option value="HOURLY">Hourly</option>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="FIXED_CONTRACT">Fixed Contract</option>
                </select>
              </div>
            </div>
          </div>

          {/* Job Details */}
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#153443]">
              <Calendar className="size-5 text-[#55B7DC]" />
              Job Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Number of Professionals Required *
                </label>
                <input
                  type="number"
                  name="professionalsRequired"
                  value={formData.professionalsRequired}
                  onChange={handleInputChange}
                  min="1"
                  max="50"
                  required
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Experience Requirements
                </label>
                <input
                  type="text"
                  name="experienceRequired"
                  value={formData.experienceRequired}
                  onChange={handleInputChange}
                  placeholder="e.g., 3+ years experience"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#153443]">
                    Preferred Start Date
                  </label>
                  <input
                    type="date"
                    name="preferredStartDate"
                    value={formData.preferredStartDate}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#153443]">
                    Expected Completion Date
                  </label>
                  <input
                    type="date"
                    name="expectedCompletionDate"
                    value={formData.expectedCompletionDate}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                  />
                </div>
              </div>
              {/* <div>
                <label className="mb-2 block text-sm font-semibold text-[#153443]">
                  Additional Instructions
                </label>
                <textarea
                  name="additionalInstructions"
                  value={formData.additionalInstructions}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Any additional requirements or notes..."
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC] resize-none"
                />
              </div> */}
            </div>
          </div>

          {/* Reference Images */}
          <div className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#153443]">
              <Upload className="size-5 text-[#55B7DC]" />
              Reference Images (Optional)
            </h2>
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCE6EF] bg-[#F8FAFC] p-8">
              <Upload className="size-12 text-[#64748B]" />
              <p className="mt-2 text-sm text-[#64748B]">
                Drag and drop images here, or click to select
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                PNG, JPG up to 5MB (Coming soon)
              </p>
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mr-2 inline size-4" />
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 className="mr-2 inline size-4" />
              {message}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#55B7DC] px-6 py-4 font-semibold text-white transition hover:bg-[#4AA5C8] disabled:opacity-60"
          >
            {submitting ? "Posting Job..." : "Post Job"}
          </button>
        </form>
      </div>
    </main>
  );
}
