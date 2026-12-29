import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ServiceCardProps {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  startingPrice?: number;
}

export default function ServiceCard({
  name,
  slug,
  description,
  icon,
  startingPrice,
}: ServiceCardProps) {
  return (
    <Link
      href={`/book-service?category=${slug}`}
      className="group block rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-[#55B7DC]"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex size-12 items-center justify-center rounded-xl bg-[#F5F9FC] text-[#55B7DC]">
          {icon ? (
            <span className="text-2xl">{icon}</span>
          ) : (
            <span className="text-xl font-bold">{name.charAt(0)}</span>
          )}
        </div>
        <ArrowRight className="size-5 text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#55B7DC]" />
      </div>

      <h3 className="text-lg font-semibold text-[#172B4D] mb-2">{name}</h3>
      
      {description && (
        <p className="text-sm text-[#64748B] mb-4 line-clamp-2">{description}</p>
      )}

      {startingPrice && (
        <p className="text-sm font-semibold text-[#55B7DC]">
          Starting from Rs. {startingPrice}
        </p>
      )}

      <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#55B7DC] group-hover:underline">
        Book Service
        <ArrowRight className="size-4" />
      </div>
    </Link>
  );
}
