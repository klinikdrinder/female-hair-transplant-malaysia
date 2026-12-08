'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

/** Phone menu: a button that opens the full list of pages, and closes again after you pick one. */
export function MobileMenu({ links, whatsapp }: { links: { href: string; label: string }[]; whatsapp: string }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()
  useEffect(() => {
    if (ref.current) ref.current.open = false
  }, [pathname])

  return (
    <details ref={ref} className="mobile-menu">
      <summary aria-label="Open menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span>Menu</span>
      </summary>
      <nav aria-label="Mobile" className="mobile-menu__panel">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>
            {l.label}
          </Link>
        ))}
        <a href={whatsapp} className="btn btn-primary">
          Free hair assessment on WhatsApp
        </a>
      </nav>
    </details>
  )
}
