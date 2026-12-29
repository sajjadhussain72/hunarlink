import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = "", ...props }: InputProps) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold">
      {label && <span>{label}</span>}
      <input
        className={`rounded-xl border border-[#DCE6EF] bg-white p-3 font-normal text-[#172B4D] focus:border-[#55B7DC] focus:ring-2 focus:ring-[#55B7DC]/20 focus:outline-none transition-all ${error ? "border-[#DC5555] focus:border-[#DC5555] focus:ring-[#DC5555]/20" : ""} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </label>
  );
}
