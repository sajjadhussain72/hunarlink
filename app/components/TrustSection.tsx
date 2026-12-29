import Link from 'next/link'
import { ShieldCheck, Users, MapPin, Star, ArrowRight } from 'lucide-react'

export default function TrustSection() {
  const trustItems = [
    {
      icon: ShieldCheck,
      title: 'Verified Professionals',
      description: 'Every professional is vetted and verified before joining our platform.',
      link: '/professionals',
    },
    {
      icon: Users,
      title: 'Managed Service',
      description: 'HunarLink coordinates and manages your service from start to finish.',
      link: '/book-service',
    },
    {
      icon: MapPin,
      title: 'Local Experts',
      description: 'Professionals from your community who understand local needs.',
      link: '/#locations',
    },
    {
      icon: Star,
      title: 'Customer Feedback',
      description: 'Real reviews and ratings from verified customers.',
      link: '/professionals',
    },
  ]

  return (
    <section className="bg-[#455575] py-24" suppressHydrationWarning>
      <div className="mx-auto max-w-7xl px-5 lg:px-8" suppressHydrationWarning>
        <div className="text-center" suppressHydrationWarning>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">Why choose HunarLink</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">Trust in every service</h2>
          <p className="mt-4 max-w-2xl mx-auto text-white/80">
            We're committed to providing reliable, professional services you can count on.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4" suppressHydrationWarning>
          {trustItems.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.title} href={item.link} className="group">
                <div className="h-full rounded-2xl border border-transparent bg-white/5 p-6 transition-all duration-300 hover:border-[#55B7DC]/30 hover:bg-white/10" suppressHydrationWarning>
                  <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-white/10 text-[#55B7DC]" suppressHydrationWarning>
                    <Icon className="size-8" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-center text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-center text-sm text-white/70">{item.description}</p>
                  <div className="mt-4 flex items-center justify-center gap-1 text-sm text-[#55B7DC] opacity-0 transition-opacity group-hover:opacity-100" suppressHydrationWarning>
                    Learn more <ArrowRight className="size-4" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="mt-12 text-center" suppressHydrationWarning>
          <Link
            href="/mission"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#55B7DC] px-6 py-3 font-semibold text-[#55B7DC] transition-all hover:bg-[#55B7DC] hover:text-white"
          >
            Learn About Our Mission
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
