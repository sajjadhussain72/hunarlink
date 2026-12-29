"use client";

import { ShieldCheck, MapPin, Star, CheckCircle2, ArrowRight } from "lucide-react";
import { Avatar } from "@/components/commen";
import Link from "next/link";
import { useEffect, useState } from "react";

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
}

const toSafeNumber = (value: unknown): number => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
};

const formatRating = (rating: unknown): string => {
  return toSafeNumber(rating).toFixed(1);
};

export default function VerifiedProfessionals() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfessionals() {
      try {
        const response = await fetch("/api/professionals?limit=4");
        const data = await response.json();
        const professionalsData: Professional[] = (
          Array.isArray(data.professionals) ? data.professionals : []
        ).map((professional: Professional) => ({
          ...professional,
          avgRating: toSafeNumber(professional.avgRating),
          reviewCount: toSafeNumber(professional.reviewCount),
        }));
        setProfessionals(professionalsData);
      } catch (error) {
        console.error("Error fetching professionals:", error);
        setProfessionals([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProfessionals();
  }, []);

  const hasProfessionals = professionals.length > 0;

  return (
    <section
      className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
      suppressHydrationWarning
    >
      <div className="text-center" suppressHydrationWarning>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">
          Our professionals
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl text-[#172B4D]">
          Meet Our Professionals
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-[#64748B]">
          Discover skilled and verified professionals ready to help you.
        </p>
      </div>

      {loading ? (
        <div
          className="mt-12 text-center text-[#64748B]"
          suppressHydrationWarning
        >
          Loading professionals...
        </div>
      ) : hasProfessionals ? (
        <>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {professionals.map((professional) => (
              <Link
                key={professional.id}
                href={`/professionals/${professional.id}`}
                className="group"
              >
                <div className="h-full rounded-2xl border border-[#DCE6EF] bg-white p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                  <div className="flex flex-col items-center text-center">
                    <Avatar
                      name={professional.name}
                      image={professional.image}
                      size="lg"
                      bgColor="bg-[#55B7DC]"
                      textColor="text-white"
                    />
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
                    <p className="mt-1 text-sm font-medium text-[#55B7DC]">
                      {professional.profession}
                    </p>
                    <p className="mt-2 text-sm text-[#64748B] line-clamp-2">
                      {professional.bio || "Experienced professional ready to help."}
                    </p>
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
                    <button className="mt-4 w-full rounded-full border-2 border-[#55B7DC] px-4 py-2 text-sm font-semibold text-[#55B7DC] transition-all hover:bg-[#55B7DC] hover:text-white">
                      View Profile
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-12 text-center" suppressHydrationWarning>
            <Link
              href="/professionals"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#55B7DC] px-6 py-3 font-semibold text-[#55B7DC] transition-all hover:bg-[#55B7DC] hover:text-white"
              suppressHydrationWarning
            >
              View All Professionals
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </>
      ) : (
        <div
          className="mt-12 rounded-3xl border border-dashed border-[#DCE6EF] bg-[#F5F9FC] p-12 text-center"
          suppressHydrationWarning
        >
          <div
            className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#DCE6EF]"
            suppressHydrationWarning
          >
            <ShieldCheck className="size-8 text-[#64748B]" aria-hidden="true" />
          </div>
          <h3
            className="mt-4 text-xl font-semibold text-[#172B4D]"
            suppressHydrationWarning
          >
            No verified professionals yet
          </h3>
          <p
            className="mt-2 text-sm text-[#64748B]"
            suppressHydrationWarning
          >
            Verified professionals will appear here as they join the HunarLink
            network.
          </p>
        </div>
      )}
    </section>
  );
}
