"use client";

import { CheckCircle2, AlertCircle, Camera, Save, Send } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Dropdown } from "@/components/commen/dropdown";
import { Avatar } from "@/components/commen";
import { authClient } from "@/lib/auth-client";
import ProfileImageUploadModal from "@/components/ProfileImageUploadModal";
import { saveProfileDraft, submitProfileForReview, getProfileUpdateStatus } from "@/app/actions/profile-updates";
import ProfessionalSidebar from "../components/ProfessionalSidebar";
import { usePathname } from "next/navigation";

export default function ProfessionalProfilePage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [profession, setProfession] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [minimumCharge, setMinimumCharge] = useState("");
  const [user, setUser] = useState<any>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [workerProf, setWorkerProf] = useState<any>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(async () => {
      const { data } = await authClient.getSession();
      if (isMounted) {
        setUser(data?.user || null);
        setLoading(false);
        
        // Check if user is approved professional and load existing profile
        if ((data?.user as any)?.role === "PROFESSIONAL") {
          try {
            const response = await fetch("/api/professional/profile");
            const profileData = await response.json();
            if (response.ok && profileData.profile) {
              const profile = profileData.profile;
              setProfession(profile.profession || "");
              setBio(profile.bio || "");
              setExperienceYears(profile.experienceYears?.toString() || "");
              setHourlyRate(profile.hourlyRate?.toString() || "");
              setMinimumCharge(profile.minimumCharge?.toString() || "");
              setWorkerProf(profile);
              setIsEditMode(true);
              setIsVerified(profile.verificationStatus === "VERIFIED");
            }

            // Get update status
            const statusResult = await getProfileUpdateStatus();
            if (statusResult.ok) {
              setUpdateStatus(statusResult.status ?? null);
            }
          } catch (error) {
            console.error("Failed to fetch profile:", error);
          }
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleImageUploadSuccess = (imageUrl: string) => {
    setUser((prev: any) => ({ ...prev, image: imageUrl }));
  };

  async function handleSaveDraft() {
    setPending(true);
    setError("");
    setMessage("");

    const data = {
      profession,
      bio,
      experienceYears: parseInt(experienceYears) || 0,
      hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
      minimumCharge: minimumCharge ? parseInt(minimumCharge) : null,
    };

    const result = await saveProfileDraft(data);

    if (!result.ok) {
      setError(result.message || "Failed to save draft");
    } else {
      setMessage("Draft saved successfully");
      setUpdateStatus("DRAFT");
    }

    setPending(false);
  }

  async function handleSubmitForReview() {
    setPending(true);
    setError("");
    setMessage("");

    // First save draft
    const data = {
      profession,
      bio,
      experienceYears: parseInt(experienceYears) || 0,
      hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
      minimumCharge: minimumCharge ? parseInt(minimumCharge) : null,
    };

    const saveResult = await saveProfileDraft(data);

    if (!saveResult.ok) {
      setError(saveResult.message || "Failed to save draft");
      setPending(false);
      return;
    }

    // Then submit for review
    const submitResult = await submitProfileForReview();

    if (!submitResult.ok) {
      setError(submitResult.message || "Failed to submit for review");
    } else {
      setMessage("Profile submitted for admin review");
      setUpdateStatus("PENDING_REVIEW");
      setTimeout(() => {
        if (mounted) {
          router.push("/professional/dashboard");
        } else {
          window.location.href = "/professional/dashboard";
        }
      }, 2000);
    }

    setPending(false);
  }

  async function submit(formData: FormData) {
    // For new professionals (not approved yet), use the old flow
    if (!isEditMode) {
      setPending(true);
      setError("");
      setMessage("");

      try {
        const response = await fetch("/api/professional/profile", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          setError(result.message || "Failed to submit profile. Please try again.");
          return;
        }

        setMessage("Your professional profile has been submitted for review. We will verify your information and approve your account.");
        setTimeout(() => {
          if (mounted) {
            router.push("/professional/pending");
          } else {
            window.location.href = "/professional/pending";
          }
        }, 3000);
      } catch {
        setError("An error occurred. Please try again.");
      } finally {
        setPending(false);
      }
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#F8FAFC] items-center justify-center">
        <div className="text-[#64748B]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]" suppressHydrationWarning>
      {/* Sidebar */}
      <ProfessionalSidebar
        user={user}
        workerProf={workerProf}
        isVerified={isVerified}
        currentPath={pathname}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Content */}
      <main className={`flex-1 p-8 transition-all duration-300 ${sidebarOpen ? "ml-72" : "ml-0"}`}>
        <div className="max-w-6xl text-left">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#153443]">Profile</h1>
            <p className="mt-2 text-[#64748B]">
              {isEditMode 
                ? "Update your skills and experience. Changes will be reviewed by admin before becoming public."
                : "Tell us about your skills and experience. Your profile will be reviewed by our team before you can receive service assignments."
              }
            </p>
          </div>

          {/* Update Status Badge */}
          {isEditMode && updateStatus && (
            <div className={`mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
              updateStatus === "DRAFT" ? "bg-[#FFF4E5] text-[#E5A23B]" :
              updateStatus === "PENDING_REVIEW" ? "bg-[#E8F4FD] text-[#2563EB]" :
              updateStatus === "APPROVED" ? "bg-[#EAF5F0] text-[#2f765b]" :
              updateStatus === "REJECTED" ? "bg-[#FEE2E2] text-[#DC2626]" :
              updateStatus === "NEEDS_CHANGES" ? "bg-[#FFF4E5] text-[#E5A23B]" :
              "bg-[#F5F5F5] text-[#60757b]"
            }`}>
              {updateStatus === "DRAFT" && "Draft Saved"}
              {updateStatus === "PENDING_REVIEW" && "Pending Review"}
              {updateStatus === "APPROVED" && "Approved"}
              {updateStatus === "REJECTED" && "Rejected"}
              {updateStatus === "NEEDS_CHANGES" && "Needs Changes"}
            </div>
          )}

          {/* Profile Form */}
          <div className="rounded-3xl border border-[#DCE6EF] bg-white p-8 shadow-sm">
            {/* Profile Image Section */}
            <div className="flex items-center gap-4 mb-8">
              <Avatar
                name={user?.name || "Professional"}
                image={user?.image}
                size="xl"
                className="size-20"
              />
              <button
                type="button"
                onClick={() => setShowImageModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#DCE6EF] px-4 py-2 text-sm font-semibold text-[#172B4D] transition hover:border-[#55B7DC] hover:bg-[#F5F9FC]"
              >
                <Camera className="size-4" />
                Change Photo
              </button>
            </div>

            <form action={submit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="profession" className="mb-2 block text-sm font-bold">
                  Profession *
                </label>
                <input type="hidden" name="profession" value={profession} />
                <Dropdown
                  options={["Electrician", "Plumber", "Carpenter", "Painter", "Mason", "Welder", "Mechanic", "AC Technician", "Other"]}
                  value={profession}
                  onChange={setProfession}
                  placeholder="Select your profession"
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="bio" className="mb-2 block text-sm font-bold">
                  Bio / Description *
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  required
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  placeholder="Describe your skills, experience, and the services you offer..."
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC] resize-none"
                />
              </div>

              <div>
                <label htmlFor="experienceYears" className="mb-2 block text-sm font-bold">
                  Years of Experience *
                </label>
                <input
                  id="experienceYears"
                  name="experienceYears"
                  type="number"
                  min="0"
                  max="50"
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="e.g., 5"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>

              <div>
                <label htmlFor="hourlyRate" className="mb-2 block text-sm font-bold">
                  Hourly Rate (PKR) - Optional
                </label>
                <input
                  id="hourlyRate"
                  name="hourlyRate"
                  type="number"
                  min="0"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  placeholder="e.g., 500"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>

              <div>
                <label htmlFor="minimumCharge" className="mb-2 block text-sm font-bold">
                  Minimum Charge (PKR) - Optional
                </label>
                <input
                  id="minimumCharge"
                  name="minimumCharge"
                  type="number"
                  min="0"
                  value={minimumCharge}
                  onChange={(e) => setMinimumCharge(e.target.value)}
                  placeholder="e.g., 1000"
                  className="w-full rounded-xl border border-[#DCE6EF] px-4 py-3 outline-none focus:border-[#55B7DC]"
                />
              </div>

              {isEditMode ? (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={pending}
                    className="flex-1 rounded-xl border-2 border-[#DCE6EF] bg-white px-5 py-3 font-bold text-[#172B4D] disabled:opacity-60 hover:border-[#55B7DC]"
                  >
                    {pending ? "Saving..." : (
                      <>
                        <Save className="inline mr-2 size-4" />
                        Save Draft
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitForReview}
                    disabled={pending || updateStatus === "PENDING_REVIEW"}
                    className="flex-1 rounded-xl bg-[#55B7DC] px-5 py-3 font-bold text-white disabled:opacity-60 hover:bg-[#4AA5C8]"
                  >
                    {pending ? "Submitting..." : (
                      <>
                        <Send className="inline mr-2 size-4" />
                        Submit for Review
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  disabled={pending}
                  className="rounded-xl bg-[#153443] px-5 py-3 font-bold text-white disabled:opacity-60"
                >
                  {pending ? "Submitting..." : "Submit for verification"}
                </button>
              )}
            </form>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
                <AlertCircle className="mr-2 inline" />
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="mt-4 rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700">
                <CheckCircle2 className="mr-2 inline" />
                {message}
              </p>
            )}
          </div>
        </div>
      </main>

      {/* Profile Image Upload Modal */}
      <ProfileImageUploadModal
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        currentImage={user?.image}
        userName={user?.name || "Professional"}
        onSuccess={handleImageUploadSuccess}
      />
    </div>
  );
}
