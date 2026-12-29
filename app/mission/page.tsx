import Link from "next/link";
import { Target, Eye, Heart, Users, ShieldCheck, Award, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Mission — HunarLink",
  description: "Learn about HunarLink's mission to empower Gilgit-Baltistan through skilled services. We connect customers with trusted local professionals.",
  keywords: ["HunarLink mission", "Gilgit-Baltistan", "skilled workers", "local professionals", "community empowerment"],
};

export default function MissionPage() {
  return (
    <main className="min-h-screen bg-[#F5F9FC] text-[#172B4D]">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#455575] to-[#172B4D] px-5 py-24 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">
              Our Mission
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
              Empowering Gilgit-Baltistan Through Skilled Services
            </h1>
            <p className="mt-6 text-lg text-white/80">
              HunarLink connects customers with trusted local professionals, creating
              opportunities for skilled workers and reliable services for communities
              across Gilgit-Baltistan.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#55B7DC]/10 text-[#55B7DC]">
              <Target className="size-8" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-[#172B4D]">Our Mission</h2>
            <p className="mt-4 text-[#64748B] leading-relaxed">
              To bridge the gap between skilled professionals and customers in
              Gilgit-Baltistan by providing a trusted, accessible platform that
              empowers local workers with meaningful employment opportunities while
              ensuring communities receive reliable, quality services.
            </p>
          </div>
          <div>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#55B7DC]/10 text-[#55B7DC]">
              <Eye className="size-8" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-[#172B4D]">Our Vision</h2>
            <p className="mt-4 text-[#64748B] leading-relaxed">
              To become the leading services marketplace in Gilgit-Baltistan,
              fostering economic growth by connecting every skilled professional
              with customers who value their expertise, creating a thriving
              ecosystem of trust and opportunity.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-white px-5 py-20">
        <div className="mx-auto max-w-7xl lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">
              What We Stand For
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#172B4D] md:text-4xl">
              Our Core Values
            </h2>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <ShieldCheck className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">Trust</h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Every professional is verified, and every service is backed by our
                commitment to quality and reliability.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <Heart className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">Community</h3>
              <p className="mt-2 text-sm text-[#64748B]">
                We believe in strengthening local communities by keeping services
                within the region and supporting local professionals.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <Users className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">Empowerment</h3>
              <p className="mt-2 text-sm text-[#64748B]">
                We provide skilled workers with the tools and platform to build
                sustainable livelihoods and grow their businesses.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <Award className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">Quality</h3>
              <p className="mt-2 text-sm text-[#64748B]">
                We maintain high standards for all professionals on our platform,
                ensuring customers receive excellent service every time.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <Target className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">Transparency</h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Clear pricing, verified profiles, and honest reviews ensure that
                customers know exactly what to expect.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE6EF] bg-[#F5F9FC] p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <ShieldCheck className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#172B4D]">Security</h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Your safety and privacy are our priority. We implement robust
                security measures to protect all users on our platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">
            How We Make It Happen
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#172B4D] md:text-4xl">
            Connecting People, Building Trust
          </h2>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          <div className="flex gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#55B7DC] text-white font-bold">
              1
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#172B4D]">
                Verification Process
              </h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Every professional undergoes a thorough verification process,
                including identity checks and skill validation, before joining
                our platform.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#55B7DC] text-white font-bold">
              2
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#172B4D]">
                Smart Matching
              </h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Our system intelligently matches customers with professionals
                based on service type, location, availability, and customer
                preferences.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#55B7DC] text-white font-bold">
              3
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#172B4D]">
                Managed Service
              </h3>
              <p className="mt-2 text-sm text-[#64748B]">
                HunarLink coordinates the entire service process, from booking
                to completion, ensuring a smooth experience for both customers
                and professionals.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#55B7DC] text-white font-bold">
              4
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#172B4D]">
                Feedback & Growth
              </h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Real customer reviews help professionals improve their services
                while helping future customers make informed decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#455575] to-[#172B4D] px-5 py-20 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Be Part of Our Mission
          </h2>
          <p className="mt-4 text-lg text-white/80">
            Whether you're a skilled professional looking for opportunities or a
            customer seeking reliable services, HunarLink is here for you.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/professional-register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#55B7DC] px-6 py-3 font-semibold text-white hover:bg-[#4A9FC2]"
            >
              Join as a Professional
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/book-service"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              Book a Service
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
