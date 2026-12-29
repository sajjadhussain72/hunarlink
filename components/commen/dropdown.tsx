"use client";

import { useState } from "react";

interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps {
  options: string[] | DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function Dropdown({ options, value, onChange, className = "", placeholder = "Select an option", disabled = false }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const isObjectOptions = options.length > 0 && typeof options[0] === 'object';
  const selectedLabel = isObjectOptions
    ? (options as DropdownOption[]).find(opt => opt.value === value)?.label || placeholder
    : value || placeholder;

  return (
    <div className={`relative w-full ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="flex w-full items-center justify-between rounded-xl border border-[#DCE6EF] bg-white p-3 text-left pr-3 text-[#172B4D] focus:border-[#55B7DC] focus:ring-2 focus:ring-[#55B7DC]/20 focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {selectedLabel}
        <svg
          className={`h-4 w-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <ul className="absolute z-50 mt-1 w-full rounded-xl border border-[#DCE6EF] bg-white p-1 shadow-lg max-h-60 overflow-auto">
          {isObjectOptions ? (
            (options as DropdownOption[]).map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-[#172B4D] hover:bg-[#F5F9FC] focus:bg-[#F5F9FC] transition-colors"
                >
                  {option.label}
                </button>
              </li>
            ))
          ) : (
            (options as string[]).map((option) => (
              <li key={option}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setIsOpen(false);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-[#172B4D] hover:bg-[#F5F9FC] focus:bg-[#F5F9FC] transition-colors"
                >
                  {option}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
