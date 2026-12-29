"use client";

import { FormEvent, useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getCustomerLocations } from "@/app/actions/locations";
import { Dropdown } from "@/components/commen/dropdown";

type Location = Awaited<ReturnType<typeof getCustomerLocations>>[number];
const services = [
  "Electrician",
  "Plumber",
  "Carpenter",
  "Painter",
  // "Mason",
  // "Welder",
  "Mechanic",
  "AC Technician",
  // "Refrigerator Technician",
  "Solar Technician",
  "CCTV Technician",
  "Internet / Network Technician",
  "Construction Worker",
  "Tile Worker",
  // "Glass Worker",
  "Cleaner",
  "Gardener",
  // "Driver",
  "Home Maintenance",
  "Loading / Shifting Worker",
  "Other Local Service",
];
const slug = (value: string) =>
  value.toLowerCase().replaceAll(" / ", "-").replaceAll(" ", "-");

function BookServiceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedProfessionalId = searchParams?.get("professionalId");
  const selectedProfessionalName = searchParams?.get("professionalName");

  const [step, setStep] = useState(1);
  const [service, setService] = useState("");
  const [locations, setLocations] = useState<Location[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    urgency: "NORMAL" as "NORMAL" | "URGENT" | "EMERGENCY",
    address: "",
    preferredDate: "",
    preferredTime: "",
    locationId: "",
  });
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function checkAuth() {
    // If no locations are available, user is likely not authenticated
    if (locations.length === 0) {
      if (mounted) {
        router.push("/sign-in?next=/book-service");
      } else {
        window.location.href = "/sign-in?next=/book-service";
      }
      return false;
    }
    return true;
  }

  useEffect(() => {
    getCustomerLocations().then(setLocations);
  }, []);
  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const next = (event: FormEvent) => {
    event.preventDefault();
    if (step === 1 && !service) return setMessage("Please choose a service.");
    if (step === 3 && !form.locationId)
      return setMessage("Please choose a service area.");
    setMessage("");
    setStep((current) => Math.min(current + 1, 4));
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!checkAuth()) return;
    setMessage("");

    try {
      const { data: session } = await authClient.getSession();
      if (!session?.user) {
        router.push("/sign-in?next=/book-service");
        return;
      }

      // Get category ID from service name
      const categoriesResponse = await fetch("/api/services?active=true");
      const categoriesData = await categoriesResponse.json();
      const category = categoriesData.categories.find((c: any) => c.name === service);

      if (!category) {
        setMessage("Service category not found. Please try again.");
        return;
      }

      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: category.id,
          title: form.title,
          description: form.description,
          urgency: form.urgency,
          address: form.address,
          preferredDate: form.preferredDate,
          preferredTime: form.preferredTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "We could not submit your request. Please try again.");
      } else {
        setSubmitted(true);
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
    }
  };
  if (submitted)
    return (
      <main
        className="min-h-screen bg-[#F5F9FC] px-5 py-16 text-[#172B4D]"
        suppressHydrationWarning
      >
        <div className="mx-auto max-w-xl rounded-3xl border border-[#DCE6EF] bg-white p-8 text-center shadow-sm md:p-12">
          <CheckCircle2 className="mx-auto size-14 text-[#16A36A]" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#E5A23B]">
            Request received
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-.05em] text-[#172B4D]">
            HunarLink is on it.
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-7 text-[#64748B]">
            We will review your request and contact you with the next update.
          </p>
          <Link
            href="/dashboard/service-requests"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#55B7DC] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A9FC2]"
          >
            View my service requests <ArrowRight />
          </Link>
        </div>
      </main>
    );
  const selectedLocation = locations.find(
    (location) => location.id === form.locationId,
  );
  return (
    <main
      className="min-h-screen bg-[#F5F9FC] text-[#172B4D]"
      suppressHydrationWarning
    >
      <header className="border-b border-[#DCE6EF] bg-white">
        <div className="mx-auto flex h-16 sm:h-20 max-w-5xl items-center justify-between px-4 sm:px-5">
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 font-semibold text-[#172B4D]"
          >
            <span className="flex size-8 sm:size-9 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
              <Wrench className="size-4 sm:size-5" />
            </span>
            <span className="text-base sm:text-lg">Hunar<span className="text-[#55B7DC]">Link</span></span>
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
          >
            Cancel
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 sm:px-5 py-8 sm:py-12">
        <div className="mb-6 sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#55B7DC]">
            Book a HunarLink service
          </p>
          <h1 className="mt-2 sm:mt-3 text-2xl sm:text-4xl font-bold tracking-[-.05em] text-[#172B4D]">
            Tell us what needs doing.
          </h1>
          <p className="mt-2 sm:mt-3 max-w-xl text-sm sm:text-base text-[#64748B]">
            We assign the right verified professional and manage the service
            from start to finish.
          </p>

          {/* Selected Professional Banner */}
          {selectedProfessionalId && selectedProfessionalName && (
            <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-[#E8F4F8] border border-[#55B7DC]/30 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex size-9 sm:size-10 items-center justify-center rounded-full bg-[#55B7DC] text-white">
                  <CheckCircle2 className="size-4 sm:size-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-[#172B4D]">
                    Selected Professional
                  </p>
                  <p className="text-xs sm:text-sm text-[#64748B]">
                    {selectedProfessionalName}
                  </p>
                </div>
              </div>
              <Link
                href="/book-service"
                className="flex items-center gap-1 text-xs sm:text-sm text-[#55B7DC] hover:underline self-start sm:self-auto"
              >
                <X className="size-3 sm:size-4" />
                Change
              </Link>
            </div>
          )}

          <div className="mt-6 sm:mt-8 grid grid-cols-4 gap-2">
            {["Service", "Details", "Location", "Review"].map(
              (label, index) => (
                <div
                  key={label}
                  className={`h-1.5 rounded-full ${index < step ? "bg-[#55B7DC]" : "bg-[#DCE6EF]"}`}
                  aria-label={`${label} ${index < step ? "complete" : "upcoming"}`}
                />
              ),
            )}
          </div>
        </div>
        <form
          onSubmit={step === 4 ? submit : next}
          className="rounded-2xl sm:rounded-3xl border border-[#DCE6EF] bg-white p-4 sm:p-6 md:p-10 shadow-sm"
        >
          {step === 1 && (
            <fieldset>
              <legend className="text-xl sm:text-2xl font-semibold text-[#172B4D]">
                What service do you need?
              </legend>
              <div className="mt-5 sm:mt-7 grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-2">
                {services.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setService(item)}
                    className={`rounded-xl border p-3 sm:p-4 text-left text-xs sm:text-sm font-semibold ${service === item ? "border-[#55B7DC] bg-[#E8F4F8] text-[#0EA5C6]" : "border-[#DCE6EF] text-[#172B4D] hover:border-[#55B7DC]"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {step === 2 && (
            <fieldset>
              <legend className="text-xl sm:text-2xl font-semibold text-[#172B4D]">
                Tell us about the problem
              </legend>
              <div className="mt-5 sm:mt-7 grid gap-4 sm:gap-5">
                <input
                  required
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Short title, e.g. Kitchen water leakage"
                  className="rounded-xl border border-[#DCE6EF] p-3 sm:p-4 text-sm sm:text-base focus:border-[#55B7DC] focus:outline-none"
                />
                <textarea
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Describe what you need help with"
                  className="min-h-32 sm:min-h-36 rounded-xl border border-[#DCE6EF] p-3 sm:p-4 text-sm sm:text-base focus:border-[#55B7DC] focus:outline-none"
                />
                <label className="grid gap-2 text-xs sm:text-sm font-semibold text-[#172B4D]">
                  Urgency
                  <Dropdown
                    options={["Normal", "Urgent", "Emergency"]}
                    value={form.urgency}
                    onChange={(value) => update("urgency", value.toUpperCase())}
                  />
                </label>
              </div>
            </fieldset>
          )}
          {step === 3 && (
            <fieldset>
              <legend className="text-xl sm:text-2xl font-semibold text-[#172B4D]">
                Where do you need the service?
              </legend>
              <div className="mt-5 sm:mt-7 grid gap-4 sm:gap-5">
                <label className="grid gap-2 text-xs sm:text-sm font-semibold text-[#172B4D]">
                  Service area
                  <Dropdown
                    options={locations.map((loc) => ({
                      label: `${loc.name} — ${loc.region}`,
                      value: loc.id,
                    }))}
                    value={form.locationId}
                    onChange={(value) => update("locationId", value)}
                    placeholder="Select an active area"
                  />
                </label>
                <label className="grid gap-2 text-xs sm:text-sm font-semibold text-[#172B4D]">
                  Complete address
                  <textarea
                    required
                    minLength={5}
                    value={form.address}
                    onChange={(e) => update("address", e.target.value)}
                    placeholder="House, street, landmark, area"
                    className="min-h-24 sm:min-h-28 rounded-xl border border-[#DCE6EF] p-3 sm:p-4 text-sm sm:text-base font-normal focus:border-[#55B7DC] focus:outline-none"
                  />
                </label>
              </div>
            </fieldset>
          )}
          {step === 4 && (
            <fieldset>
              <legend className="text-xl sm:text-2xl font-semibold text-[#172B4D]">
                Review your request
              </legend>
              <div className="mt-5 sm:mt-7 space-y-3 sm:space-y-4 rounded-2xl bg-[#F5F9FC] p-4 sm:p-5 text-xs sm:text-sm text-[#64748B]">
                <p>
                  <strong className="text-[#172B4D]">Service:</strong> {service}
                </p>
                <p>
                  <strong className="text-[#172B4D]">Area:</strong>{" "}
                  {selectedLocation?.name}, {selectedLocation?.region}
                </p>
                <p>
                  <strong className="text-[#172B4D]">Address:</strong>{" "}
                  {form.address}
                </p>
                <p>
                  <strong className="text-[#172B4D]">Request:</strong>{" "}
                  {form.title}
                </p>
                <p>
                  <strong className="text-[#172B4D]">Urgency:</strong>{" "}
                  {form.urgency}
                </p>
              </div>
            </fieldset>
          )}
          {message && (
            <p className="mt-4 sm:mt-5 rounded-xl bg-[#DC5555]/10 border border-[#DC5555]/20 p-3 text-xs sm:text-sm font-semibold text-[#DC5555]">
              {message}
            </p>
          )}
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((current) => current - 1)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#172B4D]"
              >
                <ChevronLeft className="size-4" />
                Back
              </button>
            ) : (
              <span />
            )}
            {step < 4 ? (
              <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A9FC2]">
                Continue <ArrowRight className="size-4" />
              </button>
            ) : (
              <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A9FC2]">
                Send Request to HunarLink <ShieldCheck className="size-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

export default function BookServicePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center text-[#64748B]">
          Loading...
        </div>
      }
    >
      <BookServiceContent />
    </Suspense>
  );
}
