import Link from 'next/link'
import { ArrowLeft, Heart, Headphones } from 'lucide-react'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function FavoritesPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in?next=/dashboard/favorites')
  return <main className="min-h-screen bg-[#F5F9FC] px-5 py-10 text-[#172B4D]" suppressHydrationWarning><div className="mx-auto max-w-3xl"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"><ArrowLeft data-icon="inline-start" /> Dashboard</Link><div className="mt-10 rounded-3xl border border-[#DCE6EF] bg-white p-8 text-center md:p-14"><Heart className="mx-auto text-[#55B7DC]" /><h1 className="mt-5 text-3xl font-bold text-[#172B4D]">Your trusted service team</h1><p className="mx-auto mt-3 max-w-lg leading-7 text-[#64748B]">HunarLink assigns the right verified professional for each request, so you do not need to search, compare, or negotiate with individual workers.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/book-service" className="rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white hover:bg-[#4A9FC2]">Book a service</Link><Link href="/support" className="inline-flex items-center gap-2 rounded-xl border border-[#DCE6EF] px-5 py-3 font-semibold text-[#172B4D] hover:bg-gray-50"><Headphones /> Contact HunarLink</Link></div></div></div></main>
}
