import Link from "next/link";
import { ArrowLeft, Headphones, MessageCircle, Phone } from "lucide-react";
import { SupportChat } from "@/components/support-chat";
import { publicConfig } from "@/lib/public-config";

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-[#F5F9FC] text-[#172B4D]" suppressHydrationWarning>
      <div className="mx-auto max-w-3xl px-5 py-10 lg:px-8" suppressHydrationWarning>
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#64748B] hover:text-[#55B7DC]"
        >
          <ArrowLeft data-icon="inline-start" /> Back to HunarLink
        </Link>
        <div className="rounded-3xl border border-[#DCE6EF] bg-white p-8 shadow-sm md:p-12" suppressHydrationWarning>
          <div className="flex size-14 items-center justify-center rounded-2xl bg-[#E8F4F8] text-[#55B7DC]" suppressHydrationWarning>
            <Headphones />
          </div>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[.18em] text-[#55B7DC]">
            HunarLink support
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-.04em] text-[#172B4D]">
            We manage the details, you get it done.
          </h1>
          <p className="mt-4 max-w-xl leading-7 text-[#64748B]">
            Need help with a service request, appointment, invoice, or
            complaint? Contact the HunarLink team and we will take care of it.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2" suppressHydrationWarning>
            <a
              href={
                publicConfig.phone ? `tel:${publicConfig.phone}` : undefined
              }
              className="rounded-2xl border border-[#DCE6EF] p-5 transition hover:border-[#55B7DC] hover:bg-[#F5F9FC]"
            >
              <Phone className="text-[#55B7DC]" />
              <h2 className="mt-4 font-semibold text-[#172B4D]">Call HunarLink</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Speak with our service team.
              </p>
            </a>
            <a
              href={
                publicConfig.phone
                  ? `https://wa.me/${publicConfig.phone.replace(/\D/g, "")}`
                  : undefined
              }
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-[#DCE6EF] p-5 transition hover:border-[#55B7DC] hover:bg-[#F5F9FC]"
            >
              <MessageCircle className="text-[#55B7DC]" />
              <h2 className="mt-4 font-semibold text-[#172B4D]">WhatsApp HunarLink</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Send a message about your request.
              </p>
            </a>
          </div>
          <SupportChat />
          <Link
            href="/book-service"
            className="mt-8 inline-flex rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white hover:bg-[#4A9FC2]"
          >
            Book a service
          </Link>
        </div>
      </div>
    </main>
  );
}

export const metadata = {
  title: "Support | HunarLink",
  description: "Contact the HunarLink service team.",
};
