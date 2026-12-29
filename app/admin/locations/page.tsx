"use client";

import { FormEvent, useEffect, useState, useTransition } from "react";
import {
  createLocation,
  getLocations,
  toggleLocation,
  type LocationRows,
} from "@/app/actions/locations";
import { Dropdown } from "@/components/commen/dropdown";

export default function AdminLocationsPage() {
  const [rows, setRows] = useState<NonNullable<LocationRows>>([]);
  const [form, setForm] = useState({
    name: "",
    region: "Gilgit",
    description: "",
  });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const load = () => startTransition(async () => setRows(await getLocations()));
  useEffect(load, []);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await createLocation(form);
      setMessage(result.ok ? "Location added." : result.message);
      if (result.ok) {
        setForm({ name: "", region: "Gilgit", description: "" });
        load();
      }
    });
  };
  return (
    <section className="space-y-6 p-20" suppressHydrationWarning>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#55B7DC]">
          Coverage controls
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#172B4D]">Locations</h2>
        <p className="mt-2 text-[#64748B]">
          Activate service areas without changing application code.
        </p>
      </div>
      <form
        onSubmit={submit}
        className="grid gap-3 rounded-2xl border border-[#DCE6EF] bg-white p-5 md:grid-cols-[1fr_1fr_1.4fr_auto]"
      >
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Area name"
          className="rounded-xl border border-[#DCE6EF] p-3"
        />
        <Dropdown
          options={["Gilgit", "Hunza", "Other Gilgit-Baltistan"]}
          value={form.region}
          onChange={(value) => setForm({ ...form, region: value })}
        />
        <input
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Description"
          className="rounded-xl border border-[#DCE6EF] p-3"
        />
        <button
          disabled={pending}
          className="rounded-xl bg-[#55B7DC] px-5 py-3 font-semibold text-white disabled:opacity-60"
        >
          Add location
        </button>
      </form>
      {message && <p className="text-sm font-semibold text-[#16A36A]">{message}</p>}
      <div className="overflow-hidden rounded-2xl border border-[#DCE6EF] bg-white">
        <div className="grid grid-cols-4 gap-3 border-b bg-[#F5F9FC] p-4 text-xs font-semibold uppercase tracking-wide">
          <span>Location</span>
          <span>Region</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        {rows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-4 items-center gap-3 border-b p-4 text-sm"
          >
            <div>
              <p className="font-bold">{row.name}</p>
              <p className="text-xs text-[#64748B]">
                {row.description || "Service area"}
              </p>
            </div>
            <span>{row.region}</span>
            <span>
              {row.active && row.serviceAvailable
                ? "Supported"
                : row.active
                  ? "Paused"
                  : "Inactive"}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() =>
                  startTransition(async () => {
                    await toggleLocation(row.id, "active");
                    load();
                  })
                }
                className="rounded-lg border border-[#DCE6EF] px-2 py-1 text-xs font-semibold hover:bg-[#F5F9FC]"
              >
                {row.active ? "Deactivate" : "Activate"}
              </button>
              <button
                onClick={() =>
                  startTransition(async () => {
                    await toggleLocation(row.id, "serviceAvailable");
                    load();
                  })
                }
                className="rounded-lg border border-[#DCE6EF] px-2 py-1 text-xs font-semibold hover:bg-[#F5F9FC]"
              >
                {row.serviceAvailable ? "Pause services" : "Enable services"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
