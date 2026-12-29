import Link from 'next/link'
import { getPublishedProjects } from '@/app/actions/projects'

// Rendered per request: published projects live in the database, which isn't reachable at build time
export const dynamic = 'force-dynamic'

export default async function OurWorkPage() {
  const projects = await getPublishedProjects()
  return <main className="min-h-screen bg-[#F5F9FC] px-5 py-12 text-[#172B4D]" suppressHydrationWarning><div className="mx-auto max-w-6xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#55B7DC]">HunarLink</p><h1 className="mt-3 text-4xl font-bold">Our Work</h1><p className="mt-3 max-w-2xl text-[#64748B]">Real completed work by HunarLink. We only publish projects approved for public display.</p>{projects.length === 0 ? <section className="mt-10 rounded-3xl border border-dashed border-[#DCE6EF] bg-white p-12 text-center"><h2 className="text-2xl font-semibold text-[#172B4D]">0 Projects</h2><p className="mx-auto mt-3 max-w-md text-[#64748B]">We&apos;re currently building our portfolio of completed services. Check back soon to see real HunarLink projects.</p><Link href="/book-service" className="mt-6 inline-flex rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white hover:bg-[#4A9FC2]">Request a service</Link></section> : <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{projects.map((project) => <Link key={project.id} href={`/our-work/${project.slug}`} className="rounded-3xl border border-[#DCE6EF] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><h2 className="text-xl font-semibold text-[#172B4D]">{project.title}</h2><p className="mt-3 line-clamp-2 text-sm text-[#64748B]">{project.workPerformed || 'No description available'}</p><span className="mt-5 inline-block text-sm font-semibold text-[#55B7DC]">View project →</span></Link>)}</div>}</div></main>
}
