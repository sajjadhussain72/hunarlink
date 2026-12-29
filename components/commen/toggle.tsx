'use client'

import { useState } from 'react'

interface ToggleProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  label?: string
}

export function Toggle({ checked = false, onChange, disabled = false, label }: ToggleProps) {
  const [internalChecked, setInternalChecked] = useState(checked)
  
  const isControlled = onChange !== undefined
  const isChecked = isControlled ? checked : internalChecked

  const handleChange = () => {
    const newValue = !isChecked
    if (isControlled) {
      onChange(newValue)
    } else {
      setInternalChecked(newValue)
    }
  }

  return (
    <label className={`inline-flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
      {label && <span className="text-sm font-semibold text-[#172B4D]">{label}</span>}
      <div className="relative">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
        <div
          className={`h-6 w-11 rounded-full transition-colors duration-200 ${
            isChecked ? 'bg-[#55B7DC]' : 'bg-[#DCE6EF]'
          } ${disabled ? 'opacity-50' : ''}`}
        >
          <div
            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
              isChecked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </div>
      </div>
    </label>
  )
}
