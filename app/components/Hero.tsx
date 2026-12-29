"use client";

import Image from "next/image";
import { Search, MapPin, Sparkles, BriefcaseBusiness, Users } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ProSearchBar from "@/components/commen/ProSearchBar"; // Update path if needed

export default function Hero() {
  const backgroundImages = useMemo(
    () => [
      "/nderway.png",
      "/Roofing Renovation in a Sunlit Woodland Setting.png",
      "/Sunlit Roofline.png",
      "/Elderly Painter on .png",
    ],
    [],
  );

  const [currentImage, setCurrentImage] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set([0]));
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => {
        const next = (prev + 1) % backgroundImages.length;
        setLoadedImages((prevLoaded) => new Set(prevLoaded).add(next));
        return next;
      });
    }, 5000);

    // Preload all images progressively
    backgroundImages.forEach((_, index) => {
      if (index === 0) return;
      const timer = setTimeout(() => {
        setLoadedImages((prev) => new Set(prev).add(index));
      }, index * 500);
      return () => clearTimeout(timer);
    });

    return () => {
      clearInterval(interval);
    };
  }, [backgroundImages]);

  const handleSearch = () => {
    if (!searchQuery && !selectedLocation) return;

    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (selectedLocation) params.set("location", selectedLocation);

    window.location.href = `/professionals?${params.toString()}`;
  };

  return (
    <section
      className="relative isolate overflow-hidden bg-[#455575] min-h-[85vh] sm:min-h-[92vh] grid place-items-center px-4 sm:px-5"
      suppressHydrationWarning
    >
      {/* Background image */}
      <div
        className="absolute inset-0 -z-20 overflow-hidden"
        aria-hidden="true"
        suppressHydrationWarning
      >
        {backgroundImages.map((image, index) => (
          <div
            key={image}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              currentImage === index ? "opacity-100" : "opacity-0"
            }`}
            suppressHydrationWarning
          >
            {loadedImages.has(index) && (
              <Image
                src={image}
                alt=""
                fill
                priority={false}
                quality={85}
                sizes="100vw"
                className="object-cover"
              />
            )}
          </div>
        ))}
      </div>

      {/* Dark overlay */}
      <div
        className="absolute inset-0 -z-0 bg-gradient-to-r from-[#153443]/95 via-[#153443]/80 to-[#153443]/70 sm:from-[#153443]/90 sm:via-[#153443]/75 sm:to-[#153443]/60"
        aria-hidden="true"
        suppressHydrationWarning
      />

      <div className="relative mx-auto w-full max-w-7xl" suppressHydrationWarning>
        {/* Hero content */}
        <div
          className="text-white"
          suppressHydrationWarning
        >
          <div
            className="mb-4 sm:mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-[#FFA500] backdrop-blur-sm"
            suppressHydrationWarning
          >
            <Sparkles aria-hidden="true" className="size-3 sm:size-4" />
            <span className="hidden sm:inline">Professional services, managed by HunarLink</span>
            <span className="sm:hidden">Professional services</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.1] tracking-tight">
            For everything home could be.
          </h1>

          <p className="mt-3 sm:mt-4 mb-5 sm:mb-6 text-sm sm:text-base text-white leading-[1.3] sm:leading-[1.2] font-[650] [text-shadow:0_1px_2px_rgba(0,0,0,0.35)]">
            Find local pros for repairs, upgrades, and projects big or small —
            all in one place.
          </p>

          {/* Common Search Bar */}
          <div suppressHydrationWarning>
            <ProSearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              onSearch={handleSearch}
              className="mt-6 sm:mt-8"
            />
          </div>

          {/* Trust badges */}
          <div
            className="mt-6 sm:mt-8 flex flex-wrap gap-4 sm:gap-6 text-xs sm:text-sm text-white/80"
            suppressHydrationWarning
          >
            <Link
              href="/professionals"
              className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
            >
              <div className="flex size-7 sm:size-8 items-center justify-center rounded-full bg-white/20" suppressHydrationWarning>
                <Users className="size-3 sm:size-4" aria-hidden="true" />
              </div>
              <span>Hiring Professionals</span>
            </Link>
            <Link
              href="/post-job"
              className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
            >
              <div className="flex size-7 sm:size-8 items-center justify-center rounded-full bg-white/20" suppressHydrationWarning>
                <BriefcaseBusiness className="size-3 sm:size-4" aria-hidden="true" />
              </div>
              <span>Post a Job</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}