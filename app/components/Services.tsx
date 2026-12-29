"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Sparkles,
  Wrench,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { serviceImages, name } from "@/lib/JSONData/services.data.json";

interface Service {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  active: boolean;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  active: boolean;
  services: Service[];
}


export default function Services() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch("/api/services?active=true");

        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }

        const data = await response.json();

        const groupedCategories: Category[] = (data.categories || []).map(
          (cat: Service) => ({
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            icon: cat.icon,
            image: cat.image,
            active: cat.active,
            services: [cat],
          }),
        );

        setCategories(groupedCategories);

        if (groupedCategories.length > 0) {
          setSelectedCategory(groupedCategories[0]);
        }
      } catch (error) {
        console.error("Error fetching service categories:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);

  // Check category scroll position
  const updateScrollButtons = useCallback(() => {
    const container = scrollRef.current;

    if (!container) return;

    setCanScrollLeft(container.scrollLeft > 2);

    setCanScrollRight(
      container.scrollLeft + container.clientWidth < container.scrollWidth - 2,
    );
  }, []);

  // Update buttons when categories load or window resizes
  useEffect(() => {
    updateScrollButtons();

    const container = scrollRef.current;

    if (!container) return;

    const resizeObserver = new ResizeObserver(updateScrollButtons);

    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, [categories, updateScrollButtons]);

  // Scroll categories left or right
  const scrollCategories = (direction: "left" | "right") => {
    const container = scrollRef.current;

    if (!container) return;

    container.scrollBy({
      left: direction === "right" ? 300 : -300,
      behavior: "smooth",
    });
  };

  return (
    <section id="services" className="mx-auto max-w-7xl px-4 sm:px-5 py-16 sm:py-24 lg:px-8">
      {/* Section Header */}
      <div className="text-center" suppressHydrationWarning>
        <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#55B7DC]">
          HunarLink services
        </p>

        <h2 className="mt-2 sm:mt-3 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#172B4D]">
          Pros for every project in Your Area.
        </h2>

        <p className="mx-auto mt-3 sm:mt-4 max-w-2xl text-sm sm:text-base text-[#64748B]">
          Book a service through HunarLink. Our team coordinates a verified
          professional for your location and schedule.
        </p>
      </div>

      {loading ? (
        <div
          className="mt-8 sm:mt-12 text-center text-[#64748B]"
          suppressHydrationWarning
        >
          Loading services...
        </div>
      ) : categories.length === 0 ? (
        <div
          className="mt-8 sm:mt-12 text-center text-[#64748B]"
          suppressHydrationWarning
        >
          No services available at this time.
        </div>
      ) : (
        <>
          {/* Category Navigation */}
          <div className="relative mt-8 sm:mt-12 px-2" suppressHydrationWarning>
            {/* Previous Button */}
            <button
              type="button"
              onClick={() => scrollCategories("left")}
              disabled={!canScrollLeft}
              aria-label="Previous categories"
              className="absolute -left-2 sm:-left-3 top-1/2 z-10 flex size-8 sm:size-10
              -translate-y-1/2 items-center justify-center rounded-full
              border border-[#DCE6EF] bg-white text-[#172B4D]
              shadow-md transition-all duration-300
              hover:border-[#55B7DC] hover:bg-[#55B7DC] hover:text-white
              disabled:pointer-events-none disabled:opacity-0"
            >
              <ChevronLeft className="size-4 sm:size-5" />
            </button>

            {/* Categories */}
            <div
              ref={scrollRef}
              onScroll={updateScrollButtons}
              className="flex gap-2 sm:gap-3 overflow-x-auto scroll-smooth
              py-3 [scrollbar-width:none]
              [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((category) => {
                const Icon = Wrench;
                const isSelected = selectedCategory?.id === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={isSelected}
                    className={`flex shrink-0 items-center gap-1.5 sm:gap-2
                    rounded-full px-3 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm font-semibold
                    transition-all duration-300 ${
                      isSelected
                        ? "bg-[#55B7DC] text-white shadow-lg shadow-[#55B7DC]/20"
                        : "border border-[#DCE6EF] bg-white text-[#172B4D] hover:border-[#55B7DC] hover:bg-[#F5F9FC]"
                    }`}
                  >
                    <Icon className="size-3 sm:size-4" />
                    <span className="truncate">{category.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Next Button */}
            <button
              type="button"
              onClick={() => scrollCategories("right")}
              disabled={!canScrollRight}
              aria-label="Next categories"
              className="absolute -right-2 sm:-right-3 top-1/2 z-10 flex size-8 sm:size-10
              -translate-y-1/2 items-center justify-center rounded-full
              border border-[#DCE6EF] bg-white text-[#172B4D]
              shadow-md transition-all duration-300
              hover:border-[#55B7DC] hover:bg-[#55B7DC] hover:text-white
              disabled:pointer-events-none disabled:opacity-0"
            >
              <ChevronRight className="size-4 sm:size-5" />
            </button>
          </div>
          {selectedCategory && (
            <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {selectedCategory.services.map((service) => {
                const images = serviceImages[service.slug as keyof typeof serviceImages] || [];
                const customNames = name[service.slug as keyof typeof name] || [];

                return images.map((image, index) => (
                  <Link
                    key={`${service.id}-${index}`}
                    href={`/professionals?category=${encodeURIComponent(service.slug)}`}
                    className="group relative h-56 sm:h-64 md:h-72 overflow-hidden rounded-2xl shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                  >
                    <Image
                      src={image || "/services/default.jpg"}
                      alt={`${service.name} - Image ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 md:p-5">
                      <h3 className="text-sm sm:text-base md:text-lg font-bold text-white">
                        {customNames[index] || service.name}
                      </h3>
                    </div>
                  </Link>
                ));
              })}
            </div>
          )}
        </>
      )}

      {/* View All Services */}
      <div className="mt-8 sm:mt-12 text-center" suppressHydrationWarning>
        <Link
          href="/professionals"
          className="inline-flex items-center gap-2 rounded-full
          border-2 border-[#55B7DC] px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-semibold
          text-[#55B7DC] transition-all
          hover:bg-[#55B7DC] hover:text-white"
        >
          <Sparkles className="size-3 sm:size-4" />
          View all services
        </Link>
      </div>
    </section>
  );
}
