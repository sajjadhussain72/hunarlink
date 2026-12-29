"use client";

import { useState, useRef, useEffect } from "react";
import { Search, MapPin, ArrowRight } from "lucide-react";

const DEFAULT_SERVICES = [
  "Looking for a weekly house cleaner",
  "I need a handyman for a few small jobs",
  "Monthly lawn care and gardening",
];

interface ProSearchBarProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  selectedLocation: string;
  setSelectedLocation: (value: string) => void;
  onSearch: () => void;
  services?: string[];
  placeholder?: string;
  locationPlaceholder?: string;
  buttonText?: string;
  className?: string;
}

export default function ProSearchBar({
  searchQuery,
  setSearchQuery,
  selectedLocation,
  setSelectedLocation,
  onSearch,
  services = DEFAULT_SERVICES,
  placeholder = "Describe your project or problem — be as detailed as you’d like!",
  locationPlaceholder = "Location",
  buttonText = "Find a pro",
  className = "",
}: ProSearchBarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectSuggestion = (text: string) => {
    setSearchQuery(text);
    setIsSearchFocused(false); // Returns to Image 1 (Location + Find a pro)
  };

  return (
    <div
      ref={containerRef}
      className={`w-full max-w-2xl md:w-[588px] rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden transition-all ${className}`}
      suppressHydrationWarning
    >
      {/* Top Row: Always Visible Search Input */}
      <div className="relative flex items-center px-3 sm:px-4 py-3 sm:py-3.5" suppressHydrationWarning>
        <Search className="size-4 sm:size-5 text-gray-700 shrink-0" aria-hidden="true" />
        <input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onClick={() => setIsSearchFocused(true)}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
          className="w-full border-0 bg-transparent pl-2 sm:pl-3 pr-2 text-sm text-[#172B4D] placeholder:text-gray-400 focus:outline-none focus:ring-0"
        />
      </div>

      {/* STATE 2 (Image 2): Shown when search input is clicked/focused */}
      {isSearchFocused ? (
        <div className="border-t border-gray-100 py-1.5 bg-white max-h-48 overflow-y-auto" suppressHydrationWarning>
          {services.map((service) => (
            <button
              key={service}
              type="button"
              onClick={() => handleSelectSuggestion(service)}
              className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition focus:outline-none"
            >
              <Search className="size-3 sm:size-4 text-gray-500 shrink-0" />
              <span className="truncate">{service}</span>
            </button>
          ))}
        </div>
      ) : (
        /* STATE 1 (Image 1): Default view with Location pill + Find a pro button */
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 pb-3 sm:pb-3.5 pt-1" suppressHydrationWarning>
          {/* Pill Location Input */}
          <div className="relative flex items-center w-full sm:w-[155px] rounded-full border border-gray-200 bg-white px-3 sm:px-3.5 py-2 sm:py-2.5 shrink-0" suppressHydrationWarning>
            <MapPin
              className="size-3 sm:size-4 text-gray-500 shrink-0"
              aria-hidden="true"
            />
            <input
              type="text"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSearch()}
              placeholder={locationPlaceholder}
              className="w-full border-0 bg-transparent pl-2 sm:pl-2 pr-1 text-sm text-[#172B4D] placeholder:text-gray-400 focus:outline-none focus:ring-0"
            />
          </div>

          {/* Pill Action Button */}
          <button
            type="button"
            onClick={onSearch}
            className="w-full flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#063B54] px-4 sm:px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#084c6c] focus:outline-none focus:ring-0"
          >
            {buttonText}
            <ArrowRight aria-hidden="true" className="size-3 sm:size-4" />
          </button>
        </div>
      )}
    </div>
  );
}