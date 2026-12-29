"use client"

import Link from 'next/link'
import { Phone, Mail, MapPin, Wrench, ChevronDown } from 'lucide-react'
import { useState } from 'react'

export default function Footer() {
  const [openSection, setOpenSection] = useState<string | null>(null)

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section)
  }
  return (
    <footer className="bg-[#455575] px-5 py-16 text-white" suppressHydrationWarning>
      <div className="mx-auto max-w-7xl" suppressHydrationWarning>
        <div className="grid gap-12 md:grid-cols-4" suppressHydrationWarning>
          {/* Brand - Hidden on mobile */}
          <div className="hidden md:block md:col-span-1" suppressHydrationWarning>
            <Link href="/" className="flex items-center gap-2.5" aria-label="HunarLink home">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#55B7DC] text-white">
                <Wrench aria-hidden="true" className="size-5" />
              </span>
              <span className="text-xl font-bold">
                Hunar<span className="text-[#55B7DC]">Link</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-white/60 leading-relaxed">
              Professional services, managed by HunarLink. Connecting you with verified local professionals in Gilgit-Baltistan.
            </p>
          </div>

          {/* Quick Links */}
          <div suppressHydrationWarning>
            <button
              onClick={() => toggleSection('quickLinks')}
              className="flex w-full items-center justify-between md:justify-start md:w-auto"
              suppressHydrationWarning
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#55B7DC]">Quick Links</h3>
              <ChevronDown className={`md:hidden size-4 transition-transform ${openSection === 'quickLinks' ? 'rotate-180' : ''}`} />
            </button>
            <ul className={`mt-4 space-y-3 ${openSection === 'quickLinks' || !openSection ? 'block' : 'hidden'} md:block md:mt-4`}>
              <li>
                <Link href="#services" className="text-sm text-white/80 transition hover:text-white">Our Services</Link>
              </li>
              <li>
                <Link href="#how-it-works" className="text-sm text-white/80 transition hover:text-white">How It Works</Link>
              </li>
              <li>
                <Link href="/mission" className="text-sm text-white/80 transition hover:text-white">Our Mission</Link>
              </li>
              <li>
                <Link href="/our-work" className="text-sm text-white/80 transition hover:text-white">Our Work</Link>
              </li>
              <li>
                <Link href="/professional/register" className="text-sm text-white/80 transition hover:text-white">Become a Professional</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div suppressHydrationWarning>
            <button
              onClick={() => toggleSection('contact')}
              className="flex w-full items-center justify-between md:justify-start md:w-auto"
              suppressHydrationWarning
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#55B7DC]">Contact</h3>
              <ChevronDown className={`md:hidden size-4 transition-transform ${openSection === 'contact' ? 'rotate-180' : ''}`} />
            </button>
            <ul className={`mt-4 space-y-3 ${openSection === 'contact' || !openSection ? 'block' : 'hidden'} md:block md:mt-4`}>
              <li className="flex items-center gap-2 text-sm text-white/80">
                <Phone className="size-4" aria-hidden="true" />
                <a href="tel:+923119947493" className="transition hover:text-white">+92 311 994 7493</a>
              </li>
              <li className="flex items-center gap-2 text-sm text-white/80">
                <Mail className="size-4" aria-hidden="true" />
                <a href="mailto:info@hunarlink.com" className="transition hover:text-white">info@hunarlink.com</a>
              </li>
              <li className="flex items-start gap-2 text-sm text-white/80">
                <MapPin className="size-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>Gilgit-Baltistan, Pakistan</span>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div suppressHydrationWarning>
            <button
              onClick={() => toggleSection('support')}
              className="flex w-full items-center justify-between md:justify-start md:w-auto"
              suppressHydrationWarning
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#55B7DC]">Support</h3>
              <ChevronDown className={`md:hidden size-4 transition-transform ${openSection === 'support' ? 'rotate-180' : ''}`} />
            </button>
            <ul className={`mt-4 space-y-3 ${openSection === 'support' || !openSection ? 'block' : 'hidden'} md:block md:mt-4`}>
              <li>
                <Link href="/support" className="text-sm text-white/80 transition hover:text-white">Contact Support</Link>
              </li>
              <li>
                <Link href="/support" className="text-sm text-white/80 transition hover:text-white">FAQ</Link>
              </li>
              <li>
                <Link href="/support" className="text-sm text-white/80 transition hover:text-white">Terms of Service</Link>
              </li>
              <li>
                <Link href="/support" className="text-sm text-white/80 transition hover:text-white">Privacy Policy</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8" suppressHydrationWarning>
          <div
            className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            suppressHydrationWarning
          >
            <p className="text-xs text-white/60" suppressHydrationWarning>
              © {new Date().getFullYear()} HunarLink. All rights reserved.
            </p>
            <p className="text-xs text-white/60" suppressHydrationWarning>
              Professional Services, Managed by HunarLink · Gilgit-Baltistan
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
