import Link from "next/link";

export default function CustomersPage() {
  return (
    <>
      <p className="text-sm font-semibold text-[#55B7DC]">
        Relationship management
      </p>
      <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">Customers</h2>
      <p className="mt-3 max-w-2xl text-[#64748B]">
        View customer accounts, service history, and support interactions.
      </p>
      <div className="mt-8 rounded-2xl border border-[#DCE6EF] bg-white p-8 text-center">
        <p className="text-sm text-[#64748B]">
          Customer management features coming soon.
        </p>
        <Link
          href="/admin/service-requests"
          className="mt-4 inline-block text-sm font-semibold text-[#55B7DC]"
        >
          Open client inbox
        </Link>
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
            Open messages →
          </span>
        </Link>
      </div>
    </>
  );
}
