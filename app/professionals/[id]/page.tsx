"use client";

import {
  ShieldCheck,
  MapPin,
  Star,
  CheckCircle2,
  ArrowLeft,
  Calendar,
  Award,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import { Avatar } from "@/components/commen";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface Service {
  id: string;
  serviceCategoryId: string;
  serviceName: string;
  serviceSlug: string;
  description: string | null;
  startingPrice: number | null;
}

interface ServiceArea {
  areaId: string;
  areaName: string;
  cityTownName: string;
  districtName: string;
}

interface Review {
  id: string;
  rating: number;
  qualityRating: number | null;
  professionalismRating: number | null;
  punctualityRating: number | null;
  communicationRating: number | null;
  comment: string | null;
  createdAt: string;
  customerName: string;
  customerImage: string | null;
}

interface Professional {
  id: string;
  userId: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  profession: string;
  bio: string | null;
  experienceYears: number;
  hourlyRate: number | null;
  minimumCharge: number | null;
  availabilityStatus: string;
  verificationStatus: string;
  verifiedAt: string | null;
  createdAt: string;
  avgRating: number;
  reviewCount: number;
  services: Service[];
  serviceAreas: ServiceArea[];
  reviews: Review[];
}

export default function ProfessionalProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [professional, setProfessional] = useState<Professional | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const mounted = useRef(true);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(async () => {
      const { data } = await authClient.getSession();
      if (isMounted) {
        setUser(data?.user || null);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    async function fetchProfessional() {
      if (!id) {
        console.error("No ID provided in URL params");
        setError("Invalid professional ID");
        setLoading(false);
        return;
      }

      try {
        console.log("Fetching professional with ID:", id);
        const response = await fetch(`/api/professionals/${id}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error("API error:", errorData);
          setError(errorData.message || "Failed to fetch professional");
          setProfessional(null);
          setLoading(false);
          return;
        }
        
        const data = await response.json();
        console.log("API response:", data);
        setProfessional(data.professional || null);
      } catch (error) {
        console.error("Error fetching professional:", error);
        setError("Failed to fetch professional");
        setProfessional(null);
      } finally {
        setLoading(false);
      }
    }
    fetchProfessional();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-[#64748B]">Loading profile...</div>
      </div>
    );
  }

  if (!professional) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <ShieldCheck className="mx-auto size-16 text-[#64748B]" />
          <h2 className="mt-4 text-xl font-semibold text-[#172B4D]">
            Professional not found
          </h2>
          {error && (
            <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          )}
          <Link
            href="/professionals"
            className="mt-4 inline-block text-[#55B7DC] hover:underline"
          >
            Back to Professionals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-[#DCE6EF] px-5 py-4">
        <div className="mx-auto max-w-7xl">
          <nav className="flex items-center gap-2 text-sm text-[#64748B]">
            <Link href="/" className="hover:text-[#55B7DC]">
              Home
            </Link>
            <span>/</span>
            <Link href="/professionals" className="hover:text-[#55B7DC]">
              Professionals
            </Link>
            <span>/</span>
            <span className="text-[#172B4D]">{professional.name}</span>
          </nav>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-gradient-to-br from-[#455575] to-[#556688] px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/professionals"
            className="mb-6 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Back to Professionals
          </Link>

          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <Avatar
              name={professional.name}
              image={professional.image}
              size="2xl"
              className="size-32 md:size-40"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold md:text-4xl">
                  {professional.name}
                </h1>
                {professional.verificationStatus === "VERIFIED" && (
                  <div className="flex items-center gap-1.5 rounded-full bg-[#55B7DC]/20 px-3 py-1 text-sm">
                    <CheckCircle2 className="size-4 text-[#55B7DC]" />
                    <span className="font-medium text-[#55B7DC]">Verified</span>
                  </div>
                )}
              </div>
              <p className="mt-2 text-xl text-white/90">
                {professional.profession}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="size-5 fill-[#FFD700] text-[#FFD700]" />
                  <span className="font-semibold">
                    {typeof professional.avgRating === 'number' ? professional.avgRating.toFixed(1) : '0.0'}
                  </span>
                  <span className="text-white/70">
                    ({typeof professional.reviewCount === 'number' ? professional.reviewCount : 0} reviews)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="size-5" />
                  <span>{professional.experienceYears} years experience</span>
                </div>
                {professional.availabilityStatus === "ONLINE" && (
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-green-400" />
                    <span>Available</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    if (!user) {
                      if (mounted) {
                        router.push(`/sign-in?next=/professionals/${id}`);
                      } else {
                        window.location.href = `/sign-in?next=/professionals/${id}`;
                      }
                    } else {
                      if (mounted) {
                        router.push(`/book-service?professionalId=${professional.id}&professionalName=${encodeURIComponent(professional.name)}`);
                      } else {
                        window.location.href = `/book-service?professionalId=${professional.id}&professionalName=${encodeURIComponent(professional.name)}`;
                      }
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#55B7DC] px-6 py-3 font-semibold text-white transition-all hover:bg-[#4AA5C8]"
                >
                  <MessageCircle className="size-4" />
                  Select Professional
                </button>
                {professional.phone && (
                  <a
                    href={`tel:${professional.phone}`}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-6 py-3 font-semibold text-white transition-all hover:bg-white/10"
                  >
                    <Phone className="size-4" />
                    Call
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
              <h2 className="text-xl font-semibold text-[#172B4D]">About</h2>
              <p className="mt-4 text-[#64748B] leading-relaxed">
                {professional.bio ||
                  "This professional has not added a bio yet."}
              </p>
            </section>

            {/* Services */}
            {professional.services.length > 0 && (
              <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
                <h2 className="text-xl font-semibold text-[#172B4D]">
                  Services Offered
                </h2>
                <div className="mt-4 space-y-4">
                  {professional.services.map((service) => (
                    <div
                      key={service.id}
                      className="flex items-start justify-between rounded-lg border border-[#DCE6EF] p-4"
                    >
                      <div>
                        <h3 className="font-medium text-[#172B4D]">
                          {service.serviceName}
                        </h3>
                        {service.description && (
                          <p className="mt-1 text-sm text-[#64748B]">
                            {service.description}
                          </p>
                        )}
                      </div>
                      {service.startingPrice && (
                        <div className="text-right">
                          <p className="text-sm font-semibold text-[#55B7DC]">
                            From PKR {service.startingPrice}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Service Areas */}
            {professional.serviceAreas.length > 0 && (
              <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
                <h2 className="text-xl font-semibold text-[#172B4D]">
                  Service Areas
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {professional.serviceAreas.map((area, index) => (
                    <span
                      key={`${area.areaId}-${index}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F9FC] px-3 py-1.5 text-sm text-[#64748B]"
                    >
                      <MapPin className="size-3" />
                      {area.areaName}, {area.cityTownName}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews */}
            {professional.reviews.length > 0 && (
              <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
                <h2 className="text-xl font-semibold text-[#172B4D]">
                  Reviews
                </h2>
                <div className="mt-4 space-y-6">
                  {professional.reviews.map((review) => (
                    <div
                      key={review.id}
                      className="border-b border-[#DCE6EF] pb-6 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start gap-4">
                        <Avatar
                          name={review.customerName}
                          image={review.customerImage}
                          size="md"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-[#172B4D]">
                              {review.customerName}
                            </h3>
                            <div className="flex items-center gap-1">
                              <Star className="size-4 fill-[#FFD700] text-[#FFD700]" />
                              <span className="font-semibold">
                                {review.rating}
                              </span>
                            </div>
                          </div>
                          <p className="mt-2 text-sm text-[#64748B]">
                            {review.comment}
                          </p>
                          <p className="mt-2 text-xs text-[#64748B]">
                            {new Date(review.createdAt).toLocaleDateString('en-US')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
              <h2 className="text-xl font-semibold text-[#172B4D]">Contact</h2>
              <div className="mt-4 space-y-3">
                {professional.phone && (
                  <div className="flex items-center gap-3 text-sm text-[#64748B]">
                    <Phone className="size-4 text-[#55B7DC]" />
                    <a
                      href={`tel:${professional.phone}`}
                      className="hover:text-[#55B7DC]"
                    >
                      {professional.phone}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-[#64748B]">
                  <Mail className="size-4 text-[#55B7DC]" />
                  <span className="truncate">{professional.email}</span>
                </div>
              </div>
            </section>

            {/* Pricing */}
            {(professional.hourlyRate || professional.minimumCharge) && (
              <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
                <h2 className="text-xl font-semibold text-[#172B4D]">
                  Pricing
                </h2>
                <div className="mt-4 space-y-3">
                  {professional.hourlyRate && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748B]">Hourly Rate</span>
                      <span className="font-semibold text-[#172B4D]">
                        PKR {professional.hourlyRate}/hr
                      </span>
                    </div>
                  )}
                  {professional.minimumCharge && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64748B]">Minimum Charge</span>
                      <span className="font-semibold text-[#172B4D]">
                        PKR {professional.minimumCharge}
                      </span>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Experience */}
            <section className="rounded-2xl border border-[#DCE6EF] bg-white p-6">
              <h2 className="text-xl font-semibold text-[#172B4D]">
                Experience
              </h2>
              <div className="mt-4 flex items-center gap-3">
                <Award className="size-8 text-[#55B7DC]" />
                <div>
                  <p className="text-2xl font-bold text-[#172B4D]">
                    {professional.experienceYears}+
                  </p>
                  <p className="text-sm text-[#64748B]">Years of Experience</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
