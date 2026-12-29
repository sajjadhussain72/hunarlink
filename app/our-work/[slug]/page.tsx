import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getProject } from '@/app/actions/projects'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { 
  const data = await getProject((await params).slug); 
  return { 
    title: data?.project.seoTitle ?? `${data?.project.title ?? 'Our Work'} | HunarLink`, 
    description: data?.project.seoDescription ?? data?.project.overview 
  } 
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) { 
  const data = await getProject((await params).slug); 
  if (!data) notFound(); 
  const { project, images, testimonial } = data; 
  return <main className="min-h-screen bg-[#F5F9FC] px-5 py-12 text-[#172B4D]" suppressHydrationWarning>
    <article className="mx-auto max-w-5xl">
      <Link href="/our-work" className="text-sm font-semibold text-[#55B7DC]">← Back to Our Work</Link>
      <h1 className="mt-8 text-4xl font-bold">{project.title}</h1>
      {images.length > 0 && <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {images.map((image) => <figure key={image.id} className="overflow-hidden rounded-3xl border border-[#DCE6EF] bg-white">
          <Image src={image.imageUrl} alt={image.altText} width={800} height={600} className="aspect-[4/3] w-full object-cover" loading="lazy" />
          <figcaption className="p-3 text-sm text-[#64748B]">{image.caption ?? image.imageType}</figcaption>
        </figure>)}
      </div>}
      <div className="mt-10 grid gap-8">
        <section>
          <h2 className="text-xl font-semibold text-[#172B4D]">Solution Request</h2>
          <p className="mt-3 whitespace-pre-line text-[#64748B]">{project.clientRequirement || 'No information provided'}</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-[#172B4D]">Client Requirement</h2>
          <p className="mt-3 whitespace-pre-line text-[#64748B]">{project.workPerformed || 'No information provided'}</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-[#172B4D]">Solution</h2>
          <p className="mt-3 whitespace-pre-line text-[#64748B]">{project.solution || 'No information provided'}</p>
        </section>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/book-service" className="rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white hover:bg-[#4A9FC2]">Request a service</Link>
        <Link href="/support" className="rounded-xl border border-[#DCE6EF] px-5 py-3 font-semibold text-[#172B4D] hover:bg-gray-50">Talk to HunarLink</Link>
      </div>
    </article>
  </main>
}
