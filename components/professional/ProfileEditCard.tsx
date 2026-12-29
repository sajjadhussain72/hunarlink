"use client";

import { useState } from "react";
import { User, Briefcase, Calendar, Save, CheckCircle2 } from "lucide-react";
import { Dropdown } from "@/components/commen/dropdown";
import { saveProfileDraft, submitProfileForReview } from "@/app/actions/profile-updates";

interface ProfileEditCardProps {
  user: any;
  workerProfile: any;
  updateStatus: string | null;
  updateRejectionReason: string | null;
}

export function ProfileEditCard({ user, workerProfile, updateStatus, updateRejectionReason }: ProfileEditCardProps) {
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [name, setName] = useState(user.name || "");
  const [profession, setProfession] = useState(workerProfile?.profession || "");
  const [bio, setBio] = useState(workerProfile?.bio || "");
  const [skills, setSkills] = useState(workerProfile?.skills || "");
  const [experienceYears, setExperienceYears] = useState(workerProfile?.experienceYears?.toString() || "");
  const [hourlyRate, setHourlyRate] = useState(workerProfile?.hourlyRate?.toString() || "");
  const [minimumCharge, setMinimumCharge] = useState(workerProfile?.minimumCharge?.toString() || "");
  const [nextAvailableDate, setNextAvailableDate] = useState(
    workerProfile?.nextAvailableDate ? new Date(workerProfile.nextAvailableDate).toISOString().split('T')[0] : ""
  );

  async function handleSaveDraft() {
    setPending(true);
    setError("");
    setMessage("");

    const data = {
      profession,
      bio,
      skills,
      experienceYears: parseInt(experienceYears) || 0,
      hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
      minimumCharge: minimumCharge ? parseInt(minimumCharge) : null,
      nextAvailableDate: nextAvailableDate || null,
    };

    const result = await saveProfileDraft(data);

    if (!result.ok) {
      setError(result.message || "Failed to save draft");
    } else {
      setMessage("Draft saved successfully");
      setEditing(false);
    }

    setPending(false);
  }

  async function handleSubmitForReview() {
    setPending(true);
    setError("");
    setMessage("");

    const data = {
      profession,
      bio,
      skills,
      experienceYears: parseInt(experienceYears) || 0,
      hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
      minimumCharge: minimumCharge ? parseInt(minimumCharge) : null,
      nextAvailableDate: nextAvailableDate || null,
    };

    const saveResult = await saveProfileDraft(data);

    if (!saveResult.ok) {
      setError(saveResult.message || "Failed to save draft");
      setPending(false);
      return;
    }

    const submitResult = await submitProfileForReview();

    if (!submitResult.ok) {
      setError(submitResult.message || "Failed to submit for review");
    } else {
      setMessage("Profile submitted for admin review");
      setEditing(false);
    }

    setPending(false);
  }

  return (
    <div className="rounded-3xl border border-[#e3ece7] bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#55B7DC]">
            <User className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-[#153443]">Professional Profile</h2>
            <p className="text-sm text-[#60757b]">Manage your professional information</p>
          </div>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="rounded-full border border-[#DCE6EF] px-4 py-2 text-sm font-semibold text-[#172B4D] transition hover:border-[#55B7DC] hover:bg-[#F5F9FC]"
          >
            Edit Profile
          </button>
        )}
      </div>

      {/* Update Status */}
      {updateStatus && (
        <div className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
          updateStatus === "DRAFT" ? "bg-[#FFF4E5] text-[#E5A23B]" :
          updateStatus === "PENDING_REVIEW" ? "bg-[#E8F4FD] text-[#2563EB]" :
          updateStatus === "APPROVED" ? "bg-[#EAF5F0] text-[#2f765b]" :
          updateStatus === "REJECTED" ? "bg-[#FEE2E2] text-[#DC2626]" :
          updateStatus === "NEEDS_CHANGES" ? "bg-[#FFF4E5] text-[#E5A23B]" :
          "bg-[#F5F5F5] text-[#60757b]"
        }`}>
          {updateStatus === "DRAFT" && "Draft Saved"}
          {updateStatus === "PENDING_REVIEW" && "Pending Admin Review"}
          {updateStatus === "APPROVED" && "Approved"}
          {updateStatus === "REJECTED" && "Rejected"}
          {updateStatus === "NEEDS_CHANGES" && "Needs Changes"}
        </div>
      )}
      {updateRejectionReason && (
        <p className="mt-2 text-xs text-[#60757b]">
          <span className="font-medium">Reason:</span> {updateRejectionReason}
        </p>
      )}

      {editing ? (
        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#153443]">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#153443]">Profession *</label>
            <Dropdown
              options={["Electrician", "Plumber", "Carpenter", "Painter", "Mason", "Welder", "Mechanic", "AC Technician", "Other"]}
              value={profession}
              onChange={setProfession}
              placeholder="Select your profession"
              className="w-full"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#153443]">Skills</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors"
              placeholder="e.g., Electrical wiring, Plumbing repairs, HVAC systems"
            />
            <p className="mt-1 text-xs text-[#60757b]">Separate skills with commas</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#153443]">Bio / Description *</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              placeholder="Describe your skills, experience, and the services you offer..."
              className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors resize-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#153443]">Years of Experience *</label>
            <input
              type="number"
              min="0"
              max="50"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              placeholder="e.g., 5"
              className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#153443]">Hourly Rate (PKR)</label>
              <input
                type="number"
                min="0"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                placeholder="e.g., 500"
                className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#153443]">Minimum Charge (PKR)</label>
              <input
                type="number"
                min="0"
                value={minimumCharge}
                onChange={(e) => setMinimumCharge(e.target.value)}
                placeholder="e.g., 1000"
                className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#153443]">Next Available Date</label>
            <input
              type="date"
              value={nextAvailableDate}
              onChange={(e) => setNextAvailableDate(e.target.value)}
              className="w-full rounded-xl border border-[#d9e5df] px-4 py-3 outline-none focus:border-[#55B7DC] transition-colors"
            />
            <p className="mt-1 text-xs text-[#60757b]">When are you available for new assignments?</p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={pending}
              className="flex-1 rounded-xl border-2 border-[#DCE6EF] bg-white px-5 py-3 font-bold text-[#172B4D] disabled:opacity-60 hover:border-[#55B7DC] transition-colors"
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
              className="flex-1 rounded-xl bg-[#55B7DC] px-5 py-3 font-bold text-white disabled:opacity-60 hover:bg-[#4AA5C8] transition-colors"
            >
              {pending ? "Submitting..." : (
                <>
                  <CheckCircle2 className="inline mr-2 size-4" />
                  Submit for Review
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-xl border border-[#DCE6EF] px-5 py-3 font-bold text-[#60757b] hover:bg-[#F5F5F5] transition-colors"
            >
              Cancel
            </button>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700">
              {message}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-3">
            <User className="text-[#55B7DC]" />
            <div>
              <p className="text-sm text-[#60757b]">Name</p>
              <p className="font-semibold text-[#153443]">{user.name || "Not set"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Briefcase className="text-[#55B7DC]" />
            <div>
              <p className="text-sm text-[#60757b]">Profession</p>
              <p className="font-semibold text-[#153443]">{workerProfile?.profession || "Not set"}</p>
            </div>
          </div>
          {workerProfile?.skills && (
            <div className="flex items-center gap-3">
              <Briefcase className="text-[#55B7DC]" />
              <div>
                <p className="text-sm text-[#60757b]">Skills</p>
                <p className="font-semibold text-[#153443]">{workerProfile.skills}</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <User className="text-[#55B7DC]" />
            <div>
              <p className="text-sm text-[#60757b]">Experience</p>
              <p className="font-semibold text-[#153443]">{workerProfile?.experienceYears || 0} years</p>
            </div>
          </div>
          {workerProfile?.hourlyRate && (
            <div className="flex items-center gap-3">
              <User className="text-[#55B7DC]" />
              <div>
                <p className="text-sm text-[#60757b]">Hourly Rate</p>
                <p className="font-semibold text-[#153443]">PKR {workerProfile.hourlyRate}</p>
              </div>
            </div>
          )}
          {workerProfile?.minimumCharge && (
            <div className="flex items-center gap-3">
              <User className="text-[#55B7DC]" />
              <div>
                <p className="text-sm text-[#60757b]">Minimum Charge</p>
                <p className="font-semibold text-[#153443]">PKR {workerProfile.minimumCharge}</p>
              </div>
            </div>
          )}
          {workerProfile?.nextAvailableDate && (
            <div className="flex items-center gap-3">
              <Calendar className="text-[#55B7DC]" />
              <div>
                <p className="text-sm text-[#60757b]">Next Available</p>
                <p className="font-semibold text-[#153443]">
                  {new Date(workerProfile.nextAvailableDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
