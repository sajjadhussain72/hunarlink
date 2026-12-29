import Link from "next/link";
export default function SupportPage() {
  return (
    <div suppressHydrationWarning>
      <p className="text-sm font-semibold text-[#55B7DC]">Customer care</p>
      <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">Support tickets</h2>
      <p className="mt-3 max-w-2xl text-[#64748B]">
        Handle complaints, reschedules, and customer questions.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Link
          href="/admin/conversations"
          className="rounded-2xl border border-[#DCE6EF] bg-white p-6 shadow-sm"
        >
          <h3 className="font-semibold text-[#172B4D]">Client communication</h3>
          <p className="mt-2 text-sm text-[#64748B]">
            Reply to clients directly through HunarLink without exposing
            professional contact details.
          </p>
          <span className="mt-5 inline-block text-sm font-semibold text-[#55B7DC]">
            Open client inbox
          </span>
        </Link>
      </div>
    </div>
  );
}
