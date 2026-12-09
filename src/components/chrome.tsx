import Image from 'next/image'
import Link from 'next/link'
import { asMedia, getSettings, getTreatments, whatsappHref } from '@/lib/cms'
import { WaIcon } from './ui'
import { MobileMenu } from './MobileMenu'

export async function Header() {
  const [s, treatments] = await Promise.all([getSettings(), getTreatments()])
  const main = treatments.docs[0]
  const logo = asMedia(s.logo)
  const nav = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About us' },
    ...(main ? [{ href: `/${main.slug}`, label: main.title }] : []),
    { href: '/journal', label: 'Journal' },
    { href: '/contact', label: 'Contact' },
  ]
  return (
    <header className="site-header">
      <div className="wrap header-row">
        {logo?.url ? (
          <Link href="/" className="brand brand-logo" aria-label={`${s.brandName} — home`}>
            <Image
              src={logo.url.replace(/^https?:\/\/[^/]+(?=\/api\/media\/)/, '')}
              alt={logo.alt || s.brandName}
              width={logo.width ?? 834}
              height={logo.height ?? 293}
              priority
              sizes="200px"
            />
          </Link>
        ) : (
          <Link href="/" className="brand">
            <span className="brand-name">{s.brandName}</span>
            <span className="brand-tag">{s.tagline}</span>
          </Link>
        )}
        <nav aria-label="Main" className="main-nav">
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/contact#book" className="btn btn-primary btn-sm header-cta">
          Book a private consultation
        </Link>
        <MobileMenu links={nav} whatsapp={whatsappHref(s)} />
      </div>
    </header>
  )
}

export async function Footer() {
  const [s, treatments] = await Promise.all([getSettings(), getTreatments()])
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="wrap footer-cols">
        <div>
          <p className="footer-brand">{s.brandName}</p>
          <p>Women-only hair restoration in Subang Jaya.</p>
        </div>
        <nav aria-label="Footer" className="footer-nav">
          <Link href="/about">About us</Link>
          {treatments.docs.map((t) => (
            <Link key={t.slug} href={`/${t.slug}`}>
              {t.title}
            </Link>
          ))}
          <Link href="/journal">Journal</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="footer-contact">
          {s.address && <p className="pre">{s.address}</p>}
          {s.whatsappDisplay && <p>WhatsApp {s.whatsappDisplay}</p>}
          {s.hours && <p className="pre">{s.hours}</p>}
        </div>
      </div>
      <p className="wrap footer-legal">
        © {year} {s.companyLine}
        {s.clinicName && ` · Operated by ${s.clinicName}`}
        {s.kkmLicence && `, KKM ${s.kkmLicence}`}
        {s.kkliuNumber && ` · MAB approval ${s.kkliuNumber}`} · {s.disclaimer}
      </p>
    </footer>
  )
}

/** Sticky WhatsApp + Book bar on phones. */
export async function MobileBar() {
  const s = await getSettings()
  return (
    <div className="mobile-bar">
      <a href={whatsappHref(s)} className="btn btn-ghost">
        <WaIcon /> WhatsApp
      </a>
      <Link href="/contact#book" className="btn btn-primary">
        Book
      </Link>
    </div>
  )
}
