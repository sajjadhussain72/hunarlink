import { Suspense } from "react";
import ProfessionalsContent from "./ProfessionalsContent";

export default function ProfessionalsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC]">
          <div className="bg-[#455575] px-5 py-16 text-white">
            <div className="mx-auto max-w-7xl">
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                Pros for every project in Your Area.
              </h1>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
            <div className="py-12 text-center text-[#64748B]">
              Loading professionals...
            </div>
          </div>
        </div>
      }
    >
      <ProfessionalsContent />
    </Suspense>
  );
}
