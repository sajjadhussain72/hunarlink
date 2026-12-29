
"use client";

import {
  ShieldCheck,
  Search,
  Star,
  CheckCircle2,
  ChevronDown,
  Wrench,
} from "lucide-react";
import { Avatar } from "@/components/commen";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface Professional {
  id: string;
  name: string;
  profession: string;
  bio: string | null;
  experienceYears: number;
  avgRating: number | string | null;
  reviewCount: number | string | null;
  image: string | null;
  verificationStatus: string;
  serviceCategorySlug: string | null;
  serviceCategoryId: string | null;
}

// Safely convert API values into numbers.
const toSafeNumber = (value: unknown): number => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 0;
  }

  const numberValue = Number(value);

  return Number.isFinite(numberValue) ? numberValue : 0;
};

// Safely format professional ratings.
const formatRating = (rating: unknown): string => {
  return toSafeNumber(rating).toFixed(1);
};

function ProfessionalsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category");
  
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(categorySlug);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch categories for dropdown
        const categoriesRes = await fetch("/api/services?active=true");
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData.categories || []);
        }

        // Fetch all professionals
        const response = await fetch("/api/professionals");

        if (!response.ok) {
          throw new Error("Failed to fetch professionals");
        }

        const data = await response.json();

        const professionalsData: Professional[] = (
          Array.isArray(data.professionals)
            ? data.professionals
            : []
        ).map((professional: Professional) => ({
          ...professional,
          avgRating: toSafeNumber(professional.avgRating),
          reviewCount: toSafeNumber(professional.reviewCount),
        }));

        setProfessionals(professionalsData);
      } catch (error) {
        console.error("Error fetching data:", error);
        setProfessionals([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [selectedCategory]);

  const handleCategoryChange = (slug: string | null) => {
    setSelectedCategory(slug);
    setDropdownOpen(false);
    
    // Update URL query parameter
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("category", slug);
    } else {
      params.delete("category");
    }
    router.push(`/professionals?${params.toString()}`);
  };

  const getCategoryName = () => {
    if (!selectedCategory) return "All Services";
    const category = categories.find((cat) => cat.slug === selectedCategory);
    return category ? category.name : selectedCategory;
  };

  // Search and filter professionals.
  const filteredProfessionals = professionals.filter(
    (professional) => {
      const query = searchQuery.trim().toLowerCase();

      if (!query) return true;

      return (
        professional.name?.toLowerCase().includes(query) ||
        professional.profession?.toLowerCase().includes(query) ||
        professional.bio?.toLowerCase().includes(query)
      );
    }
  );

  // Separate professionals into category matches and others
  const categoryMatches = selectedCategory
    ? filteredProfessionals.filter((p) => p.serviceCategorySlug === selectedCategory)
    : [];
  const otherProfessionals = selectedCategory
    ? filteredProfessionals.filter((p) => p.serviceCategorySlug !== selectedCategory)
    : filteredProfessionals;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* Header */}
      <div className="bg-[#455575] px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                Pros for every project in Your Area.
              </h1>
              <p className="mt-4 max-w-2xl text-white/80">
                Book a service through HunarLink. Our team coordinates a verified
                professional for your location and schedule.
              </p>
            </div>
            
            {/* Services Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Wrench className="size-4" />
                {getCategoryName()}
                <ChevronDown className={`size-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {dropdownOpen && (
                <div className="absolute right-0 z-10 mt-2 w-64 rounded-2xl border border-[#DCE6EF] bg-white shadow-xl">
                  <div className="max-h-80 overflow-y-auto p-2">
                    <button
                      onClick={() => handleCategoryChange(null)}
                      className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                        !selectedCategory
                          ? 'bg-[#55B7DC] text-white'
                          : 'text-[#172B4D] hover:bg-[#F5F9FC]'
                      }`}
                    >
                      All Services
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleCategoryChange(category.slug)}
                        className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                          selectedCategory === category.slug
                            ? 'bg-[#55B7DC] text-white'
                            : 'text-[#172B4D] hover:bg-[#F5F9FC]'
                        }`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#64748B]" />

            <input
              type="text"
              placeholder="Search by name, profession, or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-[#DCE6EF] bg-white py-4 pl-12 pr-4 text-[#172B4D] placeholder-[#64748B] focus:border-[#55B7DC] focus:outline-none focus:ring-2 focus:ring-[#55B7DC]/20"
            />
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 text-sm text-[#64748B]">
          {loading ? (
            "Loading..."
          ) : (
            <>
              {selectedCategory ? (
                <>
                  Showing {categoryMatches.length} {getCategoryName()} professional
                  {categoryMatches.length !== 1 ? "s" : ""} and {otherProfessionals.length} other
                  professional{otherProfessionals.length !== 1 ? "s" : ""}
                </>
              ) : (
                <>
                  Showing {filteredProfessionals.length} professional
                  {filteredProfessionals.length !== 1 ? "s" : ""}
                </>
              )}
            </>
          )}
        </div>

        {/* Professionals Grid */}
        {loading ? (
          <div className="py-12 text-center text-[#64748B]">
            Loading professionals...
          </div>
        ) : filteredProfessionals.length > 0 ? (
          <>
            {/* Category Matches Section */}
            {selectedCategory && categoryMatches.length > 0 && (
              <>
                <h2 className="text-xl font-semibold text-[#172B4D] mb-4">
                  {getCategoryName()} Professionals
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-8">
                  {categoryMatches.map((professional) => (
              <Link
                key={professional.id}
                href={`/professionals/${professional.id}`}
                className="group"
              >
                <div className="h-full rounded-2xl border border-[#DCE6EF] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

                  <div className="flex flex-col items-center text-center">

                    {/* Profile Image */}
                    <Avatar
                      name={professional.name}
                      image={professional.image}
                      size="xl"
                    />

                    {/* Name and Verification */}
                    <div className="mt-4 flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-[#172B4D]">
                        {professional.name}
                      </h3>

                      {professional.verificationStatus === "VERIFIED" && (
                        <div className="flex size-5 items-center justify-center rounded-full bg-[#55B7DC]">
                          <CheckCircle2
                            className="size-3 text-white"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>

                    {/* Profession */}
                    <p className="mt-1 text-sm font-medium text-[#55B7DC]">
                      {professional.profession}
                    </p>

                    {/* Bio */}
                    <p className="mt-2 line-clamp-2 text-sm text-[#64748B]">
                      {professional.bio ||
                        "Experienced professional ready to help."}
                    </p>

                    {/* Rating */}
                    <div className="mt-4 flex items-center gap-1 text-sm text-[#64748B]">
                      <Star
                        className="size-4 fill-[#55B7DC] text-[#55B7DC]"
                        aria-hidden="true"
                      />

                      <span className="font-semibold text-[#172B4D]">
                        {formatRating(professional.avgRating)}
                      </span>

                      <span className="text-[#64748B]">
                        ({toSafeNumber(professional.reviewCount)} reviews)
                      </span>
                    </div>

                    {/* View Profile */}
                    <span className="mt-4 w-full rounded-full border-2 border-[#55B7DC] px-4 py-2 text-sm font-semibold text-[#55B7DC] transition-all hover:bg-[#55B7DC] hover:text-white">
                      View Profile
                    </span>

                  </div>
                </div>
              </Link>
                    ))}
                </div>
              </>
            )}

            {/* Other Professionals Section */}
            {otherProfessionals.length > 0 && (
              <>
                {selectedCategory && (
                  <h2 className="text-xl font-semibold text-[#172B4D] mb-4">
                    Other Professionals
                  </h2>
                )}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {otherProfessionals.map((professional) => (
                    <Link
                      key={professional.id}
                      href={`/professionals/${professional.id}`}
                      className="group"
                    >
                      <div className="h-full rounded-2xl border border-[#DCE6EF] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

                        <div className="flex flex-col items-center text-center">

                          {/* Profile Image */}
                          <Avatar
                            name={professional.name}
                            image={professional.image}
                            size="xl"
                          />

                          {/* Name and Verification */}
                          <div className="mt-4 flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-[#172B4D]">
                              {professional.name}
                            </h3>

                            {professional.verificationStatus === "VERIFIED" && (
                              <div className="flex size-5 items-center justify-center rounded-full bg-[#55B7DC]">
                                <CheckCircle2
                                  className="size-3 text-white"
                                  aria-hidden="true"
                                />
                              </div>
                            )}
                          </div>

                          {/* Profession */}
                          <p className="mt-1 text-sm font-medium text-[#55B7DC]">
                            {professional.profession}
                          </p>

                          {/* Bio */}
                          <p className="mt-2 line-clamp-2 text-sm text-[#64748B]">
                            {professional.bio ||
                              "Experienced professional ready to help."}
                          </p>

                          {/* Rating */}
                          <div className="mt-4 flex items-center gap-1 text-sm text-[#64748B]">
                            <Star
                              className="size-4 fill-[#55B7DC] text-[#55B7DC]"
                              aria-hidden="true"
                            />

                            <span className="font-semibold text-[#172B4D]">
                              {formatRating(professional.avgRating)}
                            </span>

                            <span className="text-[#64748B]">
                              ({toSafeNumber(professional.reviewCount)} reviews)
                            </span>
                          </div>

                          {/* View Profile */}
                          <span className="mt-4 w-full rounded-full border-2 border-[#55B7DC] px-4 py-2 text-sm font-semibold text-[#55B7DC] transition-all hover:bg-[#55B7DC] hover:text-white">
                            View Profile
                          </span>

                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[#DCE6EF] bg-[#F5F9FC] p-12 text-center">

            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#DCE6EF]">
              <ShieldCheck
                className="size-8 text-[#64748B]"
                aria-hidden="true"
              />
            </div>

            <h3 className="mt-4 text-xl font-semibold text-[#172B4D]">
              No professionals found
            </h3>

            <p className="mt-2 text-sm text-[#64748B]">
              Try adjusting your search or check back later.
            </p>

          </div>
        )}

      </div>
    </div>
  );
}

export default function ProfessionalsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F9FC] flex items-center justify-center text-[#64748B]">
          Loading...
        </div>
      }
    >
      <ProfessionalsContent />
    </Suspense>
  );
}
