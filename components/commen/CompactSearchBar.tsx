"use client";

import { useState } from "react";
import { Search, MapPin, ArrowRight } from "lucide-react";

interface CompactSearchBarProps {
  onSearch: (query: string, location: string) => void;
}

export default function CompactSearchBar({ onSearch }: CompactSearchBarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = () => {
    onSearch(searchQuery, location);
  };

  return (
    <div className="flex items-center gap-2 bg-white rounded-full border border-gray-200 shadow-lg px-4 pl-7 py-3.5 max-w-7xl mx-auto">
      <Search className="size-4 text-gray-500 shrink-0" aria-hidden="true" />
      <input
        type="text"
        placeholder="Describe your project..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        className="flex-1 min-w-0 border-0 bg-transparent text-sm text-[#172B4D] placeholder:text-gray-400 focus:outline-none focus:ring-0"
      />
      <div className="w-px h-5 bg-gray-200 shrink-0" />
      <MapPin className="size-4 text-gray-500 shrink-0" aria-hidden="true" />
      <input
        type="text"
        placeholder="Location"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        className="w-24 border-0 bg-transparent text-sm text-[#172B4D] placeholder:text-gray-400 focus:outline-none focus:ring-0"
      />
      <button
        onClick={handleSearch}
        className="flex items-center gap-1.5 rounded-full bg-[#063B54] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#084c6c] shrink-0"
      >
        Find a pro 
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
