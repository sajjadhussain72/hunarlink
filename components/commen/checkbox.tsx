'use client'

import { Check } from 'lucide-react'

interface CheckboxProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  label?: string
  indeterminate?: boolean
}

export function Checkbox({ 
  checked = false, 
  onChange, 
  disabled = false, 
  label,
  indeterminate = false 
}: CheckboxProps) {
  const handleChange = () => {
    if (!disabled && onChange) {
      onChange(!checked)
    }
  }

  return (
    <label className={`inline-flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
        <div
          onClick={handleChange}
          className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
            checked
              ? 'border-[#55B7DC] bg-[#55B7DC]'
              : 'border-[#DCE6EF] bg-white hover:border-[#55B7DC]'
          } ${disabled ? 'opacity-50' : ''}`}
        >
          {checked && !indeterminate && <Check className="size-3.5 text-white" />}
          {indeterminate && <div className="h-1.5 w-2.5 bg-white" />}
        </div>
      </div>
      {label && <span className="text-sm font-semibold text-[#172B4D]">{label}</span>}
    </label>
  )
}
