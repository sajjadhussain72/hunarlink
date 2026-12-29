import { MapPin } from 'lucide-react'
import { getCustomerLocations } from '@/app/actions/locations'

export const dynamic = 'force-dynamic'

export default async function Locations() {
  let locations: any[] = []
  try {
    locations = await getCustomerLocations()
  } catch (error) {
    // Database not available during build or other error
    console.log('Locations data unavailable during build:', error)
  }

  // Group locations by region
  const groupedLocations = locations.reduce((acc: Record<string, any[]>, loc: any) => {
    if (!acc[loc.region]) {
      acc[loc.region] = []
    }
    acc[loc.region].push(loc)
    return acc
  }, {} as Record<string, any[]>)

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8" suppressHydrationWarning>
      <div className="text-center" suppressHydrationWarning>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">Service areas</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl text-[#172B4D]">Serving Gilgit-Baltistan</h2>
        <p className="mt-4 max-w-2xl mx-auto text-[#64748B]">
          Professional services available across major locations in the region.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2" suppressHydrationWarning>
        {Object.entries(groupedLocations).map(([region, regionLocations]) => (
          <div
            key={region}
            className="rounded-3xl border border-[#DCE6EF] bg-white p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            suppressHydrationWarning
          >
            <div className="flex items-center gap-3" suppressHydrationWarning>
              <div className="flex size-12 items-center justify-center rounded-xl bg-[#55B7DC] text-white" suppressHydrationWarning>
                <MapPin className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-[#172B4D]">{region}</h3>
            </div>
            <ul className="mt-6 space-y-3">
              {regionLocations.map((location) => (
                <li
                  key={location.id}
                  className="flex items-center gap-2 text-sm text-[#64748B]"
                  suppressHydrationWarning
                >
                  <div
                    className="size-1.5 rounded-full bg-[#55B7DC]"
                    suppressHydrationWarning
                  />
                  <span suppressHydrationWarning>{location.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center" suppressHydrationWarning>
        <p className="text-sm text-[#64748B]" suppressHydrationWarning>
          Don't see your area?{" "}
          <a
            href="/support"
            className="font-semibold text-[#55B7DC] hover:underline"
            suppressHydrationWarning
          >
            Contact us
          </a>{" "}
          to check availability.
        </p>
      </div>
    </section>
  )
}
