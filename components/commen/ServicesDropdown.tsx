"use client";

import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ServiceCategory {
  id: number;
  name: string;
  slug: string;
  active: boolean;
}

export default function ServicesDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch("/api/services?active=true");
        const data = await response.json();
        setServices(data.categories || []);
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const handleServiceClick = (slug: string) => {
    setIsOpen(false);
    router.push(`/professionals?category=${slug}`);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm font-semibold text-[#64748B] transition hover:text-[#55B7DC] hover:border-b-4 hover:border-[#676d73] pb-1"
      >
        Explore services
        <ChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-[#DCE6EF] bg-white shadow-lg py-2">
            {loading ? (
              <div className="px-4 py-3 text-sm text-[#64748B]">
                Loading services...
              </div>
            ) : services.length === 0 ? (
              <div className="px-4 py-3 text-sm text-[#64748B]">
                No services available
              </div>
            ) : (
              services.map((service) => (
                <Link
                  href='/book-service'
                  key={service.id}
                  // onClick={() => handleServiceClick(service.slug)}
                  className="block w-full px-4 py-2.5 text-left text-sm text-[#172B4D] hover:bg-[#F5F9FC] transition"
                >
                  {service.name}
                </Link>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
