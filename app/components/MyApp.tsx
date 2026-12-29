import { getCustomerLocations } from '@/app/actions/locations'

export const dynamic = 'force-dynamic'

export default async function MyApp() {
  let locations: any[] = []
  try {
    locations = await getCustomerLocations()
  } catch (error) {
    console.log('Locations data unavailable:', error)
  }

  const locationNames = locations.map((loc: any) => loc.name)

  return (
    <section className="relative bg-[url('/nderway.png')] bg-cover bg-center py-24" suppressHydrationWarning>
      <div className="absolute inset-0 bg-black/60"></div>
      <div className="relative z-10 mx-auto">
        <div className="text-center  w-full">
          <p className="!text-[38px] !leading-[1.05] !tracking-[-0.02em] !font-[563] text-[#fff]">Trusted pros, coast to coast.</p>
          <p className="!text-[18px] !leading-[1.05] !tracking-[-0.02em] my-2 !font-[563] text-[#fff]">Find your town</p>
          <div className="w-full overflow-hidden">
            <div className="flex w-max animate-scroll items-center gap-[60px]">
              {[...locationNames, ...locationNames].map((location, index) => (
                <p
                  key={`${location}-${index}`}
                  className="mt-4 !text-[28px] !leading-[1.05] !tracking-[-0.02em] my-2 !font-[563] font-bold text-[#55B7DC] rounded-full border-box shadow px-6 text-[30px] italic whitespace-nowrap"
                >
                  {location}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
