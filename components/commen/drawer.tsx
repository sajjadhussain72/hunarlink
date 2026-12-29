'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  position?: 'right' | 'left'
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Drawer({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  position = 'right',
  size = 'md' 
}: DrawerProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const sizeClasses = {
    sm: 'w-80',
    md: 'w-96',
    lg: 'w-[500px]',
    xl: 'w-[600px]'
  }

  const positionClasses = {
    right: 'right-0',
    left: 'left-0'
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div
        className={`fixed inset-y-0 z-50 ${positionClasses[position]} ${sizeClasses[size]} bg-white shadow-2xl transition-transform duration-300 ease-in-out`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between border-b border-[#DCE6EF] p-6">
              <h2 className="text-xl font-semibold text-[#172B4D]">{title}</h2>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-[#64748B] transition hover:bg-[#F5F9FC] hover:text-[#55B7DC]"
              >
                <X className="size-5" />
              </button>
            </div>
          )}
          
          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
