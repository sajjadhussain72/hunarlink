"use client";

import { useState, useRef } from "react";
import { X, Upload, Camera, CheckCircle2, AlertCircle } from "lucide-react";
import { Avatar } from "@/components/commen";

interface ProfileImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentImage: string | null;
  userName: string;
  onSuccess: (imageUrl: string) => void;
}

export default function ProfileImageUploadModal({
  isOpen,
  onClose,
  currentImage,
  userName,
  onSuccess,
}: ProfileImageUploadModalProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image");
      return;
    }

    // Validate file size (10 KB minimum, 5 MB maximum)
    if (file.size < 10 * 1024) {
      setError("File size must be at least 10 KB");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5 MB");
      return;
    }

    setError("");

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Please select an image first");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/professional/profile-image", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to upload image");
        return;
      }

      onSuccess(result.url);
      onClose();
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#172B4D]">
            Change Profile Photo
          </h2>
          <button
            onClick={handleCancel}
            className="rounded-full p-2 text-[#64748B] transition hover:bg-[#F5F9FC] hover:text-[#172B4D]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Image Preview */}
        <div className="mt-6 flex flex-col items-center">
          <div className="relative">
            <Avatar
              name={userName}
              image={preview || currentImage}
              size="2xl"
              className="size-32"
            />
            {preview && (
              <div className="absolute -bottom-2 -right-2 flex size-8 items-center justify-center rounded-full bg-[#55B7DC] text-white">
                <CheckCircle2 className="size-5" />
              </div>
            )}
          </div>
          <p className="mt-4 text-sm text-[#64748B]">
            {preview ? "New image selected" : "Choose a clear profile photo"}
          </p>
        </div>

        {/* File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/jpg"
          onChange={handleFileSelect}
          className="hidden"
          id="profile-image-input"
        />

        {/* Action Buttons */}
        <div className="mt-6 space-y-3">
          <label
            htmlFor="profile-image-input"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#DCE6EF] px-4 py-3 font-semibold text-[#172B4D] transition hover:border-[#55B7DC] hover:bg-[#F5F9FC]"
          >
            <Camera className="size-5" />
            {preview ? "Choose Different Photo" : "Choose from Gallery"}
          </label>

          {preview && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-4 py-3 font-semibold text-white transition hover:bg-[#4A9FC2] disabled:opacity-60"
            >
              {uploading ? (
                <>Uploading...</>
              ) : (
                <>
                  <Upload className="size-5" />
                  Upload Photo
                </>
              )}
            </button>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#DC5555]/10 p-3 text-sm text-[#DC5555]">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Helper Text */}
        <p className="mt-4 text-center text-xs text-[#64748B]">
          JPG, PNG or WebP • 10 KB - 5 MB
        </p>
      </div>
    </div>
  );
}
